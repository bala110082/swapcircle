const neo4j = require("neo4j-driver");

let driver = null;
let lastConnectionError = null;

/**
 * Lazily creates a single shared driver instance for the process.
 * CognoDB speaks Bolt over TLS, so the same official Neo4j driver
 * that talks to Neo4j Aura / self-hosted Neo4j works unchanged —
 * only the connection details differ.
 */
function getDriver() {
  if (driver) return driver;

  const uri = process.env.COGNODB_URI;
  const user = process.env.COGNODB_USER;
  const password = process.env.COGNODB_PASSWORD;

  if (!uri || !user || !password) {
    throw new Error(
      "Missing COGNODB_URI, COGNODB_USER or COGNODB_PASSWORD. Copy .env.example to .env and fill in the values from console.cognodb.com."
    );
  }

  driver = neo4j.driver(uri, neo4j.auth.basic(user, password), {
    maxConnectionPoolSize: 20,
    connectionAcquisitionTimeout: 10_000,
  });

  return driver;
}

/** Verifies connectivity once at startup so failures surface immediately, not on the first request. */
async function verifyConnection() {
  try {
    const d = getDriver();
    await d.verifyConnectivity();
    lastConnectionError = null;
    return { ok: true };
  } catch (err) {
    lastConnectionError = err.message;
    return { ok: false, error: err.message };
  }
}

function getLastConnectionError() {
  return lastConnectionError;
}

/**
 * Runs a single Cypher statement inside a managed session/transaction and
 * always closes the session, even on error. Every caller passes params
 * separately — no string concatenation of Cypher, ever.
 */
async function runQuery(cypher, params = {}, { write = false } = {}) {
  const d = getDriver();
  const session = d.session({ defaultAccessMode: write ? neo4j.session.WRITE : neo4j.session.READ });
  try {
    const result = write
      ? await session.executeWrite((tx) => tx.run(cypher, params))
      : await session.executeRead((tx) => tx.run(cypher, params));
    return result.records;
  } finally {
    await session.close();
  }
}

/** Runs several writes inside one transaction — used by the seed script. */
async function runInTransaction(work) {
  const d = getDriver();
  const session = d.session({ defaultAccessMode: neo4j.session.WRITE });
  try {
    return await session.executeWrite(work);
  } finally {
    await session.close();
  }
}

async function closeDriver() {
  if (driver) {
    await driver.close();
    driver = null;
  }
}

module.exports = {
  getDriver,
  verifyConnection,
  getLastConnectionError,
  runQuery,
  runInTransaction,
  closeDriver,
  neo4j,
};
