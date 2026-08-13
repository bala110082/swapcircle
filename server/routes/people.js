const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");
const Q = require("../queries/cypher");

// GET /api/people — full directory
router.get("/", async (req, res, next) => {
  try {
    const records = await runQuery(Q.PEOPLE_DIRECTORY);
    res.json(
      records.map((r) => ({
        id: r.get("id"),
        name: r.get("name"),
        bio: r.get("bio"),
        avatarSeed: r.get("avatarSeed"),
        neighborhood: r.get("neighborhood"),
        offers: r.get("offers").filter(Boolean),
        wants: r.get("wants").filter(Boolean),
      }))
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/people/search?term=... — used by the "path to this person" picker
router.get("/search", async (req, res, next) => {
  try {
    const term = req.query.term || "";
    if (term.length < 2) return res.json([]);
    const records = await runQuery(Q.SEARCH_PEOPLE, { term });
    res.json(records.map((r) => ({ id: r.get("id"), name: r.get("name") })));
  } catch (err) {
    next(err);
  }
});

// GET /api/people/:id — full profile
router.get("/:id", async (req, res, next) => {
  try {
    const records = await runQuery(Q.PERSON_PROFILE, { personId: req.params.id });
    if (!records.length) return res.status(404).json({ error: "not_found" });
    const r = records[0];
    res.json({
      id: r.get("id"),
      name: r.get("name"),
      bio: r.get("bio"),
      email: r.get("email"),
      avatarSeed: r.get("avatarSeed"),
      joinedAt: r.get("joinedAt") ? r.get("joinedAt").toString() : null,
      neighborhood: r.get("neighborhood"),
      offers: r.get("offers").filter((o) => o.skill),
      wants: r.get("wants").filter((w) => w.skill),
      trusts: r.get("trusts").filter((t) => t.id),
      trustedBy: r.get("trustedBy").filter((t) => t.id),
      completedSwaps: r.get("completedSwaps").filter((s) => s.id),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
