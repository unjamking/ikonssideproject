// npm run db:setup   creates the tables and adds the test data (empty database)
// npm run db:reset   DELETES everything first, then does the same
import "dotenv/config";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import pg from "pg";

const readSql = (name) => readFileSync(new URL(name, import.meta.url), "utf8");

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  if (process.argv.includes("--reset")) {
    const ask = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await ask.question(`Delete ALL data in "${client.database}"? Type yes: `);
    ask.close();
    if (answer !== "yes") throw new Error("Nothing was deleted.");
    await client.query("DROP VIEW IF EXISTS job_totals");
    await client.query("DROP TABLE IF EXISTS notes, job_parts, jobs, cars, customers, users");
  }
  // Between BEGIN and COMMIT, either everything is saved or nothing is.
  await client.query("BEGIN");
  await client.query(readSql("schema.sql"));
  await client.query(readSql("seed.sql"));
  await client.query("COMMIT");
  console.log("Tables and test data are ready. Next: npm run add-user");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
