import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

function configuredPoolMax(): number {
  const raw = process.env.PG_POOL_MAX;
  if (raw === undefined || raw.trim() === "") return 5;

  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 20) {
    throw new Error("PG_POOL_MAX must be a whole number from 1 to 20.");
  }
  return value;
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: configuredPoolMax(),
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 10_000,
  keepAlive: true,
});
export const db = drizzle(pool, { schema });

export * from "./schema";
