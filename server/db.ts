import { getDatabase } from "@netlify/database";
import type { QueryRunner } from "./recapRepository";

let cached: QueryRunner | null = null;

export function getQueryRunner(): QueryRunner {
  if (cached) return cached;
  const database = getDatabase();
  cached = {
    async query<T>(sql: string, params?: unknown[]) {
      const rows = await database.sql.unsafe(sql, params ?? []) as unknown as T[];
      return { rows };
    },
  };
  return cached;
}
