import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema/index";

const { Pool } = pg;

export * from "./schema/index";
export { schema };

export type DatabaseInstance = ReturnType<typeof createDb>;

/**
 * Creates and returns a Drizzle database client configured with the given connection string.
 */
export function createDb(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  return drizzle(pool, { schema });
}
