import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

function buildSslConfig() {
  const rejectUnauthorized =
    process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false";

  if (process.env.DB_SSL_CA) {
    return {
      ca: process.env.DB_SSL_CA.replace(/\\n/g, "\n"),
      rejectUnauthorized,
    };
  }

  if (process.env.DB_SSL_CA_PATH) {
    const resolvedPath = path.resolve(process.cwd(), process.env.DB_SSL_CA_PATH);
    if (fs.existsSync(resolvedPath)) {
      return {
        ca: fs.readFileSync(resolvedPath, "utf8"),
        rejectUnauthorized,
      };
    }
  }

  // Aiven requires TLS; allow TLS connection even if local ca.pem is omitted when explicitly configured
  return { rejectUnauthorized };
}

export function isDbConfigured() {
  return Boolean(
    process.env.DB_HOST &&
      process.env.DB_USER &&
      process.env.DB_PASSWORD &&
      process.env.DB_NAME,
  );
}

let pool = null;

export function getPool() {
  if (!isDbConfigured()) {
    throw new Error(
      "Database environment variables are not configured. Copy .env.example to .env and enter your Aiven MySQL credentials.",
    );
  }

  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 25060),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: buildSslConfig(),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  return pool;
}

export async function testConnection() {
  const db = getPool();
  const [rows] = await db.query("SELECT 1 AS ok, VERSION() AS version");
  return rows[0];
}
