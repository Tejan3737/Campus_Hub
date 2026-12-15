import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { getPool } from "../config/db.js";

function splitSqlStatements(sqlText) {
  const statements = [];
  let delimiter = ";";
  let buffer = "";

  const lines = sqlText.split(/\r?\n/);
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("--")) {
      continue;
    }

    const delimiterMatch = trimmed.match(/^DELIMITER\s+(\S+)$/i);
    if (delimiterMatch) {
      delimiter = delimiterMatch[1];
      continue;
    }

    buffer += `${rawLine}\n`;

    if (trimmed.endsWith(delimiter)) {
      const statement = buffer.trim().slice(0, -delimiter.length).trim();
      if (statement) {
        statements.push(statement);
      }
      buffer = "";
    }
  }

  if (buffer.trim()) {
    statements.push(buffer.trim());
  }

  return statements;
}

async function runSqlFile(connection, relativePath) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  const content = fs.readFileSync(fullPath, "utf8");
  const statements = splitSqlStatements(content);

  console.log(`Executing ${relativePath} (${statements.length} statements)...`);
  for (const statement of statements) {
    await connection.query(statement);
  }
}

async function main() {
  const pool = getPool();
  const connection = await pool.getConnection();
  const seedOnly = process.argv.includes("--seed-only");

  try {
    if (seedOnly) {
      await connection.beginTransaction();
    }

    try {
      if (!seedOnly) {
        await runSqlFile(connection, "database/schema.sql");
        await runSqlFile(connection, "database/triggers.sql");
      }
      await runSqlFile(connection, "database/seed.sql");

      if (seedOnly) {
        await connection.commit();
        console.log("Database seed complete.");
        return;
      }

      const [tables] = await connection.query("SHOW TABLES");
      const [triggers] = await connection.query("SHOW TRIGGERS");
      console.log(
        `Aiven MySQL setup complete: ${tables.length} tables and ${triggers.length} triggers active.`,
      );
    } catch (error) {
      if (seedOnly) {
        await connection.rollback();
      }
      throw error;
    }
  } finally {
    connection.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Database setup failed:", error.message);
  process.exit(1);
});
