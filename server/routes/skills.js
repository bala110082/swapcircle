const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");
const Q = require("../queries/cypher");

const toNum = (v) => (v && typeof v.toNumber === "function" ? v.toNumber() : v);

// GET /api/skills — the bulletin board: every skill with offer/want counts
router.get("/", async (req, res, next) => {
  try {
    const records = await runQuery(Q.BULLETIN_BOARD);
    res.json(
      records.map((r) => ({
        id: r.get("id"),
        name: r.get("name"),
        category: r.get("category"),
        offerCount: toNum(r.get("offerCount")),
        wantCount: toNum(r.get("wantCount")),
      }))
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/skills/:id — detail: who offers it, who wants it
router.get("/:id", async (req, res, next) => {
  try {
    const records = await runQuery(Q.SKILL_DETAIL, { skillId: req.params.id });
    if (!records.length) return res.status(404).json({ error: "not_found" });
    const r = records[0];
    res.json({
      id: r.get("id"),
      name: r.get("name"),
      category: r.get("category"),
      offers: r.get("offers"),
      wants: r.get("wants").filter((w) => w.id),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/skills/:id/related — 2-hop co-occurrence recommendation
router.get("/:id/related", async (req, res, next) => {
  try {
    const records = await runQuery(Q.RELATED_SKILLS, { skillId: req.params.id });
    res.json(
      records.map((r) => ({
        id: r.get("id"),
        name: r.get("name"),
        category: r.get("category"),
        sharedOfferers: toNum(r.get("sharedOfferers")),
      }))
    );
  } catch (err) {
    next(err);
  }
});

module.exports = router;
