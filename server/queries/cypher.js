/**
 * All Cypher lives here, in one place, so it's easy to review end to end.
 * Every statement takes parameters via $placeholders — nothing is ever
 * built by concatenating user input into the query string.
 */

module.exports = {
  // ---------------------------------------------------------------------
  // Schema
  // ---------------------------------------------------------------------
  CONSTRAINTS: [
    "CREATE CONSTRAINT person_id IF NOT EXISTS FOR (p:Person) REQUIRE p.id IS UNIQUE",
    "CREATE CONSTRAINT skill_id IF NOT EXISTS FOR (s:Skill) REQUIRE s.id IS UNIQUE",
    "CREATE CONSTRAINT neighborhood_id IF NOT EXISTS FOR (n:Neighborhood) REQUIRE n.id IS UNIQUE",
  ],

  WIPE_ALL: "MATCH (n) DETACH DELETE n",

  // ---------------------------------------------------------------------
  // Seeding (write)
  // ---------------------------------------------------------------------
  CREATE_NEIGHBORHOOD: `
    MERGE (n:Neighborhood {id: $id})
    SET n.name = $name, n.city = $city
  `,

  CREATE_SKILL: `
    MERGE (s:Skill {id: $id})
    SET s.name = $name, s.category = $category
  `,

  CREATE_PERSON: `
    MERGE (p:Person {id: $id})
    SET p.name = $name,
        p.email = $email,
        p.bio = $bio,
        p.avatarSeed = $avatarSeed,
        p.joinedAt = date($joinedAt)
    WITH p
    MATCH (n:Neighborhood {id: $neighborhoodId})
    MERGE (p)-[:LIVES_IN]->(n)
  `,

  CREATE_OFFER: `
    MATCH (p:Person {id: $personId}), (s:Skill {id: $skillId})
    MERGE (p)-[r:OFFERS]->(s)
    SET r.level = $level, r.description = $description, r.since = date($since)
  `,

  CREATE_WANT: `
    MATCH (p:Person {id: $personId}), (s:Skill {id: $skillId})
    MERGE (p)-[r:WANTS]->(s)
    SET r.priority = $priority, r.description = $description
  `,

  CREATE_TRUST: `
    MATCH (a:Person {id: $fromId}), (b:Person {id: $toId})
    MERGE (a)-[r:TRUSTS]->(b)
    SET r.since = date($since), r.strength = $strength
  `,

  CREATE_SWAP: `
    MATCH (a:Person {id: $fromId}), (b:Person {id: $toId}), (s:Skill {id: $skillId})
    MERGE (a)-[r:COMPLETED_SWAP_WITH]->(b)
    SET r.skill = s.name, r.date = date($date), r.rating = $rating
  `,

  // ---------------------------------------------------------------------
  // Browse / read
  // ---------------------------------------------------------------------
  BULLETIN_BOARD: `
    MATCH (s:Skill)
    OPTIONAL MATCH (offerer:Person)-[o:OFFERS]->(s)
    OPTIONAL MATCH (wanter:Person)-[w:WANTS]->(s)
    WITH s,
         count(DISTINCT offerer) AS offerCount,
         count(DISTINCT wanter) AS wantCount
    RETURN s.id AS id, s.name AS name, s.category AS category,
           offerCount, wantCount
    ORDER BY (offerCount + wantCount) DESC, s.name ASC
  `,

  SKILL_DETAIL: `
    MATCH (s:Skill {id: $skillId})
    OPTIONAL MATCH (offerer:Person)-[o:OFFERS]->(s)
    OPTIONAL MATCH (offerer)-[:LIVES_IN]->(hood:Neighborhood)
    WITH s, collect(DISTINCT {
      id: offerer.id, name: offerer.name, level: o.level,
      description: o.description, neighborhood: hood.name
    }) AS offers
    OPTIONAL MATCH (wanter:Person)-[w:WANTS]->(s)
    RETURN s.id AS id, s.name AS name, s.category AS category,
           [x IN offers WHERE x.id IS NOT NULL] AS offers,
           collect(DISTINCT {id: wanter.id, name: wanter.name, priority: w.priority}) AS wants
  `,

  PEOPLE_DIRECTORY: `
    MATCH (p:Person)-[:LIVES_IN]->(n:Neighborhood)
    OPTIONAL MATCH (p)-[:OFFERS]->(os:Skill)
    OPTIONAL MATCH (p)-[:WANTS]->(ws:Skill)
    RETURN p.id AS id, p.name AS name, p.bio AS bio, p.avatarSeed AS avatarSeed,
           n.name AS neighborhood,
           collect(DISTINCT os.name) AS offers,
           collect(DISTINCT ws.name) AS wants
    ORDER BY p.name ASC
  `,

  PERSON_PROFILE: `
    MATCH (p:Person {id: $personId})-[:LIVES_IN]->(n:Neighborhood)
    OPTIONAL MATCH (p)-[o:OFFERS]->(os:Skill)
    OPTIONAL MATCH (p)-[w:WANTS]->(ws:Skill)
    OPTIONAL MATCH (p)-[t:TRUSTS]->(trusted:Person)
    OPTIONAL MATCH (truster:Person)-[t2:TRUSTS]->(p)
    OPTIONAL MATCH (p)-[sw:COMPLETED_SWAP_WITH]->(partner:Person)
    RETURN p.id AS id, p.name AS name, p.bio AS bio, p.email AS email,
           p.avatarSeed AS avatarSeed, p.joinedAt AS joinedAt,
           n.name AS neighborhood,
           collect(DISTINCT {skill: os.name, level: o.level, description: o.description}) AS offers,
           collect(DISTINCT {skill: ws.name, priority: w.priority, description: w.description}) AS wants,
           collect(DISTINCT {id: trusted.id, name: trusted.name, strength: t.strength}) AS trusts,
           collect(DISTINCT {id: truster.id, name: truster.name, strength: t2.strength}) AS trustedBy,
           collect(DISTINCT {id: partner.id, name: partner.name, skill: sw.skill, rating: sw.rating}) AS completedSwaps
  `,

  // ---------------------------------------------------------------------
  // The interesting graph traversals
  // ---------------------------------------------------------------------

  /**
   * Query 1 — "Who can teach me X, and how well do I actually know them?"
   * Multi-hop (2+ hop) traversal: walk up to 3 TRUSTS hops out from the
   * seeker, find people at the far end who OFFER the wanted skill, and
   * rank by how short & strong the trust chain is. This is the core
   * "friend-of-a-friend" recommendation a relational join table on
   * (follower_id, followee_id) could technically express for a FIXED
   * hop count, but not for an arbitrary, unbounded chain length in one
   * declarative statement — see query 2 for the version without a cap.
   */
  FIND_TEACHERS_VIA_TRUST_NETWORK: `
    MATCH (me:Person {id: $personId})
    MATCH (s:Skill {id: $skillId})
    MATCH path = (me)-[:TRUSTS*1..3]->(teacher:Person)-[offer:OFFERS]->(s)
    WHERE teacher.id <> me.id
    WITH teacher, offer, path,
         length(path) - 1 AS hops,
         reduce(acc = 1.0, r IN relationships(path)[0..-1] | acc * r.strength) AS trustScore
    OPTIONAL MATCH (teacher)-[:LIVES_IN]->(hood:Neighborhood)
    RETURN DISTINCT teacher.id AS id, teacher.name AS name, teacher.bio AS bio,
           hood.name AS neighborhood, offer.level AS level, offer.description AS description,
           hops, round(trustScore * 100) / 100 AS trustScore
    ORDER BY hops ASC, trustScore DESC
    LIMIT 20
  `,

  /**
   * Query 2 — "Is there ANY trusted path to this person at all, and what is it?"
   * A variable-length shortest-path query with no upper bound on hops.
   * This is the textbook "relational databases find this awkward" case:
   * in SQL it needs a recursive CTE with a hand-rolled cycle guard and
   * still can't easily return "shortest of possibly many paths" as a
   * single row of intermediate names the way `shortestPath()` does here.
   */
  SHORTEST_TRUST_PATH: `
    MATCH (start:Person {id: $fromId}), (end:Person {id: $toId})
    MATCH path = shortestPath((start)-[:TRUSTS*..8]->(end))
    RETURN [n IN nodes(path) | {id: n.id, name: n.name}] AS chain,
           length(path) AS hops
  `,

  /**
   * Query 3 — "People who offer what I offer also tend to offer..."
   * A 2-hop skill co-occurrence query used to suggest related skills to
   * add to a profile — an awkward self-join-of-a-self-join in SQL, a
   * one-line pattern here.
   */
  RELATED_SKILLS: `
    MATCH (p:Person)-[:OFFERS]->(s:Skill {id: $skillId})
    MATCH (p)-[:OFFERS]->(related:Skill)
    WHERE related.id <> s.id
    RETURN related.id AS id, related.name AS name, related.category AS category,
           count(DISTINCT p) AS sharedOfferers
    ORDER BY sharedOfferers DESC, related.name ASC
    LIMIT 8
  `,

  /**
   * Query 4 — Neighborhood skill gap: skills people want locally that
   * nobody within the same neighborhood offers. Requires aggregating
   * across two different relationship types scoped by a shared
   * neighborhood node — simple graph pattern, fiddly set of relational
   * joins and NOT EXISTS subqueries.
   */
  NEIGHBORHOOD_GAPS: `
    MATCH (hood:Neighborhood {id: $neighborhoodId})<-[:LIVES_IN]-(wanter:Person)-[w:WANTS]->(s:Skill)
    WHERE NOT (hood)<-[:LIVES_IN]-(:Person)-[:OFFERS]->(s)
    RETURN s.id AS id, s.name AS name, s.category AS category,
           count(DISTINCT wanter) AS wantedByCount,
           collect(DISTINCT wanter.name)[0..5] AS examples
    ORDER BY wantedByCount DESC, s.name ASC
  `,

  NEIGHBORHOODS_LIST: `
    MATCH (n:Neighborhood)
    OPTIONAL MATCH (n)<-[:LIVES_IN]-(p:Person)
    RETURN n.id AS id, n.name AS name, n.city AS city, count(p) AS residentCount
    ORDER BY n.name ASC
  `,

  SKILLS_LIST: `
    MATCH (s:Skill)
    RETURN s.id AS id, s.name AS name, s.category AS category
    ORDER BY s.category ASC, s.name ASC
  `,

  SEARCH_PEOPLE: `
    MATCH (p:Person)
    WHERE toLower(p.name) CONTAINS toLower($term)
    RETURN p.id AS id, p.name AS name
    ORDER BY p.name ASC
    LIMIT 10
  `,
};
