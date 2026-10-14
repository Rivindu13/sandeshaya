import { createDb, type DatabaseInstance } from "@sandeshaya/db";

let dbInstance: DatabaseInstance | null = null;

/**
 * Server-only database client singleton.
 * Uses DATABASE_URL from environment variables.
 */
export function getDb(): DatabaseInstance {
  if (!dbInstance) {
    const connectionString =
      process.env.DATABASE_URL ||
      "postgresql://sandeshaya_app:replace_me@localhost:5432/sandeshaya";
    dbInstance = createDb(connectionString);
  }
  return dbInstance;
}

export const db = getDb();
