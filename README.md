# SwapCircle

A hyperlocal skill-bartering board. Neighbors post what they can teach and what
they want to learn; SwapCircle finds a match by walking the web of trust
between people — not just a flat list of offers and wants.

Built on **CognoDB** (openCypher over Bolt) via the official Neo4j driver.

![Node](https://img.shields.io/badge/node-%3E%3D18-informational)
![Cypher](https://img.shields.io/badge/query%20language-openCypher-4c7a52)
![Driver](https://img.shields.io/badge/driver-neo4j--driver%20%40%205.x-3a6b8a)
![License](https://img.shields.io/badge/license-MIT-8a5aa8)

<p align="center">
  <img src="docs/screenshots/board-view.png" width="820" alt="SwapCircle board view — skill cards pinned to a corkboard">
</p>

<p align="center"><em>The board, live: 37 skills, 32 neighbors, all pulled from a running CognoDB instance — not mockups. More in <a href="#6-see-it-in-action">§6</a>.</em></p>

**Jump to:** [Why a graph database?](#1-why-a-graph-database) ·
[Data model](#2-data-model) ·
[Setup](#3-setup) ·
[The main queries](#4-the-main-queries-explained) ·
[Project structure](#5-project-structure) ·
[See it in action](#6-see-it-in-action) ·
[Run it yourself](#7-run-it-yourself)

---

## 1. Why a graph database?

The whole point of SwapCircle is a question a spreadsheet answers badly:
**"Who can teach me guitar, that I'd actually trust to let into my house?"**

That's not "find rows where skill = guitar." It's "starting from me, walk
outward through the people I trust, and the people *they* trust, until you
find someone who offers guitar lessons — and tell me how far out you had to
go and how solid that chain is." A few things fall out of modeling this as a
graph instead of tables:

- **Variable-depth trust traversal.** A friend-of-a-friend match is a 2-hop
  walk; a friend-of-a-friend-of-a-friend is 3. In SQL this means either a
  fixed number of hand-written self-joins (one per hop depth you want to
  support) or a recursive CTE with manual cycle protection. In Cypher it's
  `(me)-[:TRUSTS*1..3]->(teacher)-[:OFFERS]->(skill)` — one pattern, and the
  depth is a parameter, not a schema decision.
- **Shortest path is a primitive, not a project.** "Who would have to
  introduce me to this person?" is `shortestPath()` in one line. The
  relational version needs a recursive CTE, a visited-set to avoid cycles,
  and still can't cleanly return "the path" as a single structured result —
  you get one row per edge and have to stitch it back together in
  application code.
- **The interesting queries are all multi-relationship-type walks.**
  "Skills wanted in this neighborhood that nobody in the neighborhood
  offers" touches `LIVES_IN`, `WANTS`, and `OFFERS` in one pattern with a
  negative match baked in. As a join, that's a `NOT IN (SELECT ...)`
  subquery across three tables that gets harder to read every time you add
  a relationship type.
- **The schema grows by adding relationship types, not migrations.**
  `COMPLETED_SWAP_WITH` and the two-tier `TRUSTS` network were both added
  after the first pass of this app without touching a single existing
  table or writing a migration — they're just new edges between nodes that
  already existed.

None of this is impossible in a relational database. It's just that the
natural unit of the domain — "a person, a relationship, another person" — is
already the storage model in a graph, instead of something you reconstruct
with joins every time you need it.

---

## 2. Data model

**Nodes**

| Label | Key properties |
|---|---|
| `Person` | `id`, `name`, `email`, `bio`, `avatarSeed`, `joinedAt` |
| `Skill` | `id`, `name`, `category` |
| `Neighborhood` | `id`, `name`, `city` |

**Relationships**

| Relationship | Direction | Properties | Meaning |
|---|---|---|---|
| `(Person)-[:LIVES_IN]->(Neighborhood)` | one-way | — | where someone lives |
| `(Person)-[:OFFERS]->(Skill)` | one-way | `level`, `description`, `since` | a skill someone can teach |
| `(Person)-[:WANTS]->(Skill)` | one-way | `priority`, `description` | a skill someone wants to learn |
| `(Person)-[:TRUSTS]->(Person)` | **directed, not symmetric** | `strength` (0–1), `since` | "I'd introduce this person into my circle" |
| `(Person)-[:COMPLETED_SWAP_WITH]->(Person)` | one-way | `skill`, `date`, `rating` | a finished trade, for social proof |

```mermaid
graph LR
  P1((Person)) -- LIVES_IN --> N((Neighborhood))
  P1 -- OFFERS --> S1((Skill))
  P1 -- WANTS --> S2((Skill))
  P1 -- TRUSTS --> P2((Person))
  P1 -- COMPLETED_SWAP_WITH --> P2
  P2 -- OFFERS --> S2
```

`TRUSTS` is deliberately directed and asymmetric — trusting someone doesn't
mean they trust you back — which is exactly the kind of relationship that's
awkward to represent well in a relational schema (you'd want a join table
with a directionality column and would still lose the ability to cheaply
walk it multiple hops).

---

## 3. Setup

### 3.1 Create the CognoDB instance

1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) (free tier, no card required).
2. From the console, create a free **c0** instance and pick a region.
3. Copy the connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`)
   and the generated password for user `cognodb` — the password is shown
   once.

### 3.2 Configure the app

```bash
cp .env.example .env
# then edit .env:
#   COGNODB_URI=bolt+s://<your-instance-id>.databases.cognodb.cloud
#   COGNODB_USER=cognodb
#   COGNODB_PASSWORD=<your password>
```

### 3.3 Install, seed, run

```bash
npm install
npm run seed        # loads neighborhoods, skills, people, trust edges, swaps
npm start            # http://localhost:4000
```

`npm run seed` is idempotent (everything is `MERGE`d on a unique `id`), so
re-running it just re-applies the same dataset. Pass `--reset` to wipe the
graph first: `npm run seed:reset`.

If the database is unreachable, the server still starts — every `/api/*`
route responds with a clear `503` and a message instead of crashing or
hanging, and the UI shows a banner rather than a blank page. Fix `.env` and
refresh; no restart needed, `/api/health` re-checks the connection live.

---

## 4. The main queries, explained

All Cypher lives in one place: [`server/queries/cypher.js`](server/queries/cypher.js).
Every query is run through the official driver with named parameters — no
string concatenation.

**Find a match** (`FIND_TEACHERS_VIA_TRUST_NETWORK`) — the core feature. From
a person, walk 1 to 3 `TRUSTS` hops out, land on anyone who `OFFERS` the
requested skill, and rank by hop count then by the product of trust
`strength` along the chain. This is the multi-hop traversal requirement.

```cypher
MATCH (me:Person {id: $personId})
MATCH (s:Skill {id: $skillId})
MATCH path = (me)-[:TRUSTS*1..3]->(teacher:Person)-[offer:OFFERS]->(s)
WHERE teacher.id <> me.id
WITH teacher, offer, path,
     length(path) - 1 AS hops,
     reduce(acc = 1.0, r IN relationships(path)[0..-1] | acc * r.strength) AS trustScore
...
ORDER BY hops ASC, trustScore DESC
```

**Trace an introduction** (`SHORTEST_TRUST_PATH`) — the "relational databases
find this awkward" query. An unbounded variable-length shortest path between
two specific people:

```cypher
MATCH path = shortestPath((start)-[:TRUSTS*..8]->(end))
RETURN [n IN nodes(path) | {id: n.id, name: n.name}] AS chain, length(path) AS hops
```

**Neighborhood gaps** (`NEIGHBORHOOD_GAPS`) — skills wanted locally with no
local supply, using pattern negation across three relationship types:

```cypher
MATCH (hood:Neighborhood {id: $id})<-[:LIVES_IN]-(wanter:Person)-[w:WANTS]->(s:Skill)
WHERE NOT (hood)<-[:LIVES_IN]-(:Person)-[:OFFERS]->(s)
RETURN s.name, count(DISTINCT wanter) AS wantedByCount, ...
```

**Related skills** (`RELATED_SKILLS`) — a 2-hop co-occurrence pattern used
for "people who offer this also often offer…" suggestions.

---

## 5. Project structure

```
swapcircle/
├── server/
│   ├── index.js            Express app, health check, error handling
│   ├── db.js                CognoDB/Neo4j driver, parameterised query runner
│   ├── queries/cypher.js    every Cypher statement, one place to review
│   └── routes/               people, skills, matches, neighborhoods
├── scripts/
│   ├── data.js               seed dataset (neighborhoods, skills, people, trust, swaps)
│   └── seed.js                loads it into CognoDB
├── public/                   static frontend (vanilla HTML/CSS/JS, no build step)
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
└── .env.example
```

No framework build step on the frontend by design — the app is small enough
that a bundler would add more ceremony than it removes, and it keeps "clone,
`npm install`, `npm run seed`, `npm start`" as the entire setup story.

---

## 6. See it in action

Every screenshot below is a real run against a seeded CognoDB instance — 6
neighborhoods, 37 skills, 32 people, 44 trust edges, 14 completed swaps. No
mockups, no Photoshop. If you want the exact same data, [§3](#3-setup) +
`npm run seed` reproduces it.

<table>
<tr>
<td width="50%" valign="top">

**The board**
Every skill on offer or wanted, filterable by name or category.

<img src="docs/screenshots/board-view.png" alt="Board view listing skill cards like Web Development, Guitar Lessons, 3D Printing">

</td>
<td width="50%" valign="top">

**Tap a card**
Web Development — offered by one person, wanted by five, plus a related-skill
suggestion pulled from a 2-hop co-occurrence query.

<img src="docs/screenshots/skill-detail.png" alt="Skill detail overlay for Web Development showing offers, wants, and related skills">

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Neighbors**
All 32 people on the board, each with a quick-glance summary of what they
offer and want.

<img src="docs/screenshots/neighbors-view.png" alt="Grid of neighbor cards with avatars, neighborhoods, and skill tags">

</td>
<td width="50%" valign="top">

**A full profile**
Offers, wants, who they trust, who trusts them, and completed swaps with
star ratings — everything needed to decide whether to reach out.

<img src="docs/screenshots/person-detail.png" alt="Person detail overlay for Aisha Malik showing trust relationships and a completed swap">

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Find a Match** — the core feature
Hana Kobayashi wants to learn 3D printing. `FIND_TEACHERS_VIA_TRUST_NETWORK`
walks her trust network and surfaces Noah Kessler, someone she trusts
directly, who teaches it.

<img src="docs/screenshots/find-a-match.png" alt="Find a Match result connecting Hana Kobayashi to Noah Kessler for 3D printing">

</td>
<td width="50%" valign="top">

**Trace an Introduction**
Amara Osei and Oren Blackwood don't know each other — `SHORTEST_TRUST_PATH`
finds the 2-hop chain through Luca Ferrante who could make the introduction.

<img src="docs/screenshots/trace-introduction.png" alt="Trace an introduction showing a 2-hop chain from Amara Osei through Luca Ferrante to Oren Blackwood">

</td>
</tr>
<tr>
<td width="50%" valign="top">

**Neighborhood Gaps**
In Maple Heights, Spanish tutoring is wanted by two neighbors and offered by
zero — `NEIGHBORHOOD_GAPS` surfaces exactly that, ranked by demand.

<img src="docs/screenshots/neighborhood-gaps.png" alt="Neighborhood gaps list for Maple Heights showing Spanish Tutoring wanted by two neighbors">

</td>
<td width="50%" valign="top">

**Try these yourself**
Every result above is reproducible locally:

- Match: *I am* `Hana Kobayashi`, *I want to learn* `3D Printing`
- Path: *From* `Amara Osei` *to* `Oren Blackwood`
- Gaps: *Neighborhood* `Maple Heights`

See [§7](#7-run-it-yourself) to get the board running, then plug these in.

</td>
</tr>
</table>

## 7. Run it yourself

There's no hosted demo — CognoDB's free tier is meant for exactly this kind
of local, personal instance, and the whole point of [§3](#3-setup) is that
`clone → npm install → npm run seed → npm start` gets you the app in the
screenshots above in a couple of minutes:

```bash
git clone <this-repo>
cd swapcircle
npm install
cp .env.example .env   # fill in your CognoDB credentials, see §3.1
npm run seed
npm start              # http://localhost:4000
```


