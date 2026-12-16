// A singleton PostgreSQL connection pool configured with SSL support so it works seamlessly with Supabase Session pooler
import { Pool } from "pg";

declare global {
  var pgPool: Pool | undefined;
}

if (!process.env.DATABASE_URL) {
  throw new Error("Missing DATABASE_URL environment variable");
}

export const pool =
  global.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes("localhost")
      ? false
      : { rejectUnauthorized: false },
    max: 10,
  });

if (process.env.NODE_ENV !== "production") {
  global.pgPool = pool;
}