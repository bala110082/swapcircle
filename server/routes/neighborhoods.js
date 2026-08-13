const express = require("express");
const router = express.Router();
const { runQuery } = require("../db");
const Q = require("../queries/cypher");

// GET /api/neighborhoods — list all neighborhoods with resident counts
router.get("/", async (req, res, next) => {
  try {
    const records = await runQuery(Q.NEIGHBORHOODS_LIST);
    const neighborhoods = records.map((r) => ({
      id: r.get("id"),
      name: r.get("name"),
      city: r.get("city"),
      residentCount: r.get("residentCount").toNumber
        ? r.get("residentCount").toNumber()
        : r.get("residentCount"),
    }));
    res.json(neighborhoods);
  } catch (err) {
    next(err);
  }
});

// GET /api/neighborhoods/:id/gaps — skills wanted locally that nobody nearby offers
router.get("/:id/gaps", async (req, res, next) => {
  try {
    const records = await runQuery(Q.NEIGHBORHOOD_GAPS, { neighborhoodId: req.params.id });
    const gaps = records.map((r) => ({
      id: r.get("id"),
      name: r.get("name"),
      category: r.get("category"),
      wantedByCount: r.get("wantedByCount").toNumber
        ? r.get("wantedByCount").toNumber()
        : r.get("wantedByCount"),
      examples: r.get("examples"),
    }));
    res.json(gaps);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
