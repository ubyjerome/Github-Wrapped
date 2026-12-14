import type { Recap } from "../shared/recap";

export interface QueryResult<T> {
  rows: T[];
}

export interface QueryRunner {
  query<T = unknown>(sql: string, params?: unknown[]): Promise<QueryResult<T>>;
}

interface RecapRow {
  slug: string;
  username: string;
  year: number;
  avatar_url: string | null;
  display_name: string | null;
  stats: unknown;
  persona: unknown;
  persona_name: string;
  story: string;
  persona_reasons: unknown;
  created_at: Date | string;
}

function rowToRecap(row: RecapRow): Recap {
  return {
    slug: row.slug,
    username: row.username,
    year: row.year,
    avatarUrl: row.avatar_url,
    displayName: row.display_name,
    stats: row.stats as Recap["stats"],
    persona: {
      personaName: row.persona_name,
      story: row.story,
      personaReasons: row.persona_reasons as string[],
    },
    createdAt: new Date(row.created_at).toISOString(),
  };
}

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

export function makeSlug(random: () => number = Math.random): string {
  let slug = "";
  for (let index = 0; index < 8; index += 1) {
    slug += ALPHABET[Math.floor(random() * ALPHABET.length)];
  }
  return slug;
}

export class RecapRepository {
  constructor(private readonly db: QueryRunner) {}

  async findByUsernameAndYear(username: string, year: number): Promise<Recap | null> {
    const { rows } = await this.db.query<RecapRow>(
      `SELECT * FROM recaps WHERE lower(username) = lower($1) AND year = $2 LIMIT 1`,
      [username, year],
    );
    return rows[0] ? rowToRecap(rows[0]) : null;
  }

  async findBySlug(slug: string): Promise<Recap | null> {
    const { rows } = await this.db.query<RecapRow>(`SELECT * FROM recaps WHERE slug = $1 LIMIT 1`, [
      slug,
    ]);
    return rows[0] ? rowToRecap(rows[0]) : null;
  }

  async insert(recap: Recap): Promise<Recap> {
    const { rows } = await this.db.query<RecapRow>(
      `INSERT INTO recaps
        (slug, username, year, avatar_url, display_name, stats, persona, persona_name, story, persona_reasons)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (username, year) DO UPDATE SET username = recaps.username
       RETURNING *`,
      [
        recap.slug,
        recap.username,
        recap.year,
        recap.avatarUrl,
        recap.displayName,
        JSON.stringify(recap.stats),
        JSON.stringify(recap.persona),
        recap.persona.personaName,
        recap.persona.story,
        JSON.stringify(recap.persona.personaReasons),
      ],
    );
    return rowToRecap(rows[0]);
  }
}
