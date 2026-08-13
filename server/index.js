require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { verifyConnection, getLastConnectionError, closeDriver } = require("./db");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan("tiny"));

// Serve the static frontend
app.use(express.static(path.join(__dirname, "..", "public")));

// /api/health always runs the real check itself, so it can recover the
// connection after a fixed .env without needing a server restart.
app.get("/api/health", async (req, res) => {
  const status = await verifyConnection();
  req.app.locals.dbOk = status.ok;
  res.status(status.ok ? 200 : 503).json(status);
});

// Every other API call should fail fast with a clear, specific error
// instead of an unhandled exception or a generic 500 if the DB is down.
app.use("/api", (req, res, next) => {
  if (req.app.locals.dbOk === false) {
    return res.status(503).json({
      error: "database_unreachable",
      message:
        "SwapCircle can't reach the CognoDB instance right now. Check COGNODB_URI / COGNODB_PASSWORD in .env and that the instance is running.",
      detail: getLastConnectionError(),
    });
  }
  next();
});

app.use("/api/neighborhoods", require("./routes/neighborhoods"));
app.use("/api/skills", require("./routes/skills"));
app.use("/api/people", require("./routes/people"));
app.use("/api/matches", require("./routes/matches"));

// Central error handler — routes call next(err) on unexpected failures.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "internal_error", message: err.message });
});

async function start() {
  const status = await verifyConnection();
  app.locals.dbOk = status.ok;
  if (!status.ok) {
    console.warn(
      `\n⚠️  Could not connect to CognoDB at startup: ${status.error}\n` +
        "   The server will still start so you can fix .env without restarting,\n" +
        "   but API requests will return 503 until the connection succeeds.\n"
    );
  } else {
    console.log("✅ Connected to CognoDB.");
  }

  app.listen(PORT, () => {
    console.log(`SwapCircle running at http://localhost:${PORT}`);
  });
}

process.on("SIGINT", async () => {
  await closeDriver();
  process.exit(0);
});

start();
