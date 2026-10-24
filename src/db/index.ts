import { Pool } from "pg";
import * as schema from "./schema";
import { drizzle } from "drizzle-orm/node-postgres";

const rawConnectionString = process.env.DATABASE_URL || "";
const isLocal = rawConnectionString.includes("localhost") || rawConnectionString.includes("127.0.0.1");

const pool = new Pool({
  connectionString: rawConnectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  // Vercel keeps many warm instances; each would otherwise open up to 10 slots
  // (and hold them indefinitely), exhausting the micro's max_connections.
  max: 5,
  idleTimeoutMillis: 30_000,
  maxUses: 2_000,
  maxLifetimeSeconds: 300,
});

export const db = drizzle(pool, { schema });
