const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");
const Q = require("../queries/cypher");

const toNum = (v) => (v && typeof v.toNumber === "function" ? v.toNumber() : v);

// GET /api/matches?personId=...&skillId=...
// Core feature: who can teach me `skillId`, walked out through my trust
// network up to 3 hops, ranked by hop count then trust score.
router.get("/", async (req, res, next) => {
  try {
    const { personId, skillId } = req.query;
    if (!personId || !skillId) {
      return res.status(400).json({ error: "bad_request", message: "personId and skillId are required." });
    }
    const records = await runQuery(Q.FIND_TEACHERS_VIA_TRUST_NETWORK, { personId, skillId });
    res.json(
      records.map((r) => ({
        id: r.get("id"),
        name: r.get("name"),
        bio: r.get("bio"),
        neighborhood: r.get("neighborhood"),
        level: r.get("level"),
        description: r.get("description"),
        hops: toNum(r.get("hops")),
        trustScore: toNum(r.get("trustScore")),
      }))
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/matches/path?fromId=...&toId=...
// "Who can introduce me to this person?" — shortest trust path, any length.
router.get("/path", async (req, res, next) => {
  try {
    const { fromId, toId } = req.query;
    if (!fromId || !toId) {
      return res.status(400).json({ error: "bad_request", message: "fromId and toId are required." });
    }
    const records = await runQuery(Q.SHORTEST_TRUST_PATH, { fromId, toId });
    if (!records.length) {
      return res.json({ found: false, chain: [], hops: null });
    }
    const r = records[0];
    res.json({ found: true, chain: r.get("chain"), hops: toNum(r.get("hops")) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
