// npm run add-user   adds a staff member, or gives an existing one a new password
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import bcrypt from "bcryptjs";
import pg from "pg";

const ask = createInterface({ input: process.stdin, output: process.stdout });
const name = (await ask.question("Name: ")).trim();
const email = (await ask.question("Email: ")).trim().toLowerCase();
const password = await ask.question("Password (visible while you type): ");
ask.close();

if (!name || !email.includes("@") || password.length < 8) {
  console.error("Needs a name, a valid email and a password of 8 or more characters.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(
  `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
   ON CONFLICT (email) DO UPDATE
   SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash`,
  [name, email, await bcrypt.hash(password, 10)],
);
await client.end();
console.log(`${email} can now log in.`);
