// Crea las tablas si aún no existen. Se ejecuta antes de compilar y de desarrollar.
import { createClient } from "@libsql/client";

try {
  process.loadEnvFile();
} catch {
  // Sin archivo .env: se usan las variables del sistema
}

const { TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, VERCEL } = process.env;

if (VERCEL && !TURSO_DATABASE_URL) {
  console.error("Falta TURSO_DATABASE_URL: conecta una base de datos en Vercel.");
  process.exit(1);
}

const client = createClient({
  url: TURSO_DATABASE_URL ?? "file:local.db",
  authToken: TURSO_AUTH_TOKEN,
});

await client.batch(
  [
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      image TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS links (
      code TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      user_id INTEGER REFERENCES users (id),
      clicks INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    )`,
    `CREATE INDEX IF NOT EXISTS links_user_id ON links (user_id)`,
  ],
  "write"
);

client.close();
console.log("Base de datos lista");
