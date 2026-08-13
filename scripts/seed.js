require("dotenv").config();
const { runQuery, verifyConnection, closeDriver } = require("../server/db");
const Q = require("../server/queries/cypher");
const { neighborhoods, skills, people, trust, swaps } = require("./data");

const RESET = process.argv.includes("--reset");

async function main() {
  console.log("Connecting to CognoDB...");
  const status = await verifyConnection();
  if (!status.ok) {
    console.error(`\n❌ Could not connect: ${status.error}`);
    console.error("Check COGNODB_URI / COGNODB_USER / COGNODB_PASSWORD in .env\n");
    process.exit(1);
  }
  console.log("✅ Connected.");

  if (RESET) {
    console.log("Wiping existing graph (--reset was passed)...");
    await runQuery(Q.WIPE_ALL, {}, { write: true });
  }

  console.log("Applying uniqueness constraints...");
  for (const stmt of Q.CONSTRAINTS) {
    await runQuery(stmt, {}, { write: true });
  }

  console.log(`Creating ${neighborhoods.length} neighborhoods...`);
  for (const n of neighborhoods) {
    await runQuery(Q.CREATE_NEIGHBORHOOD, n, { write: true });
  }

  console.log(`Creating ${skills.length} skills...`);
  for (const s of skills) {
    await runQuery(Q.CREATE_SKILL, s, { write: true });
  }

  console.log(`Creating ${people.length} people...`);
  for (const p of people) {
    await runQuery(
      Q.CREATE_PERSON,
      {
        id: p.id,
        name: p.name,
        email: `${p.id.replace("p-", "")}@example.com`,
        bio: p.bio,
        avatarSeed: p.id,
        joinedAt: "2021-01-01",
        neighborhoodId: p.hood,
      },
      { write: true }
    );

    for (const o of p.offers) {
      await runQuery(
        Q.CREATE_OFFER,
        { personId: p.id, skillId: o.skill, level: o.level, description: o.description, since: o.since },
        { write: true }
      );
    }

    for (const w of p.wants) {
      await runQuery(
        Q.CREATE_WANT,
        { personId: p.id, skillId: w.skill, priority: w.priority, description: w.description },
        { write: true }
      );
    }
  }

  console.log(`Creating ${trust.length} trust relationships...`);
  for (const [fromId, toId, strength, since] of trust) {
    await runQuery(Q.CREATE_TRUST, { fromId, toId, strength, since }, { write: true });
  }

  console.log(`Creating ${swaps.length} completed swaps...`);
  for (const [fromId, toId, skillId, date, rating] of swaps) {
    await runQuery(Q.CREATE_SWAP, { fromId, toId, skillId, date, rating }, { write: true });
  }

  console.log("\n✅ Seed complete.");
  console.log(
    `   ${neighborhoods.length} neighborhoods · ${skills.length} skills · ${people.length} people · ${trust.length} trust edges · ${swaps.length} swaps\n`
  );

  await closeDriver();
}

main().catch(async (err) => {
  console.error("\n❌ Seed failed:", err.message);
  await closeDriver();
  process.exit(1);
});
