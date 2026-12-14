import type { Recap } from "../shared/recap";

/**
 * The subset of the Netlify Blobs store API this repository uses.
 * The real store comes from getStore("recaps") in ./recapStore.
 * See https://docs.netlify.com/build/data-and-storage/netlify-blobs/
 */
export interface RecapStore {
  get(key: string, options: { type: "json" }): Promise<unknown>;
  setJSON(
    key: string,
    value: unknown,
    options?: { onlyIfNew?: boolean },
  ): Promise<{ modified: boolean; etag?: string }>;
  delete(key: string): Promise<void>;
}

interface RecapIndexEntry {
  slug: string;
}

function indexKey(username: string, year: number): string {
  return `by-username-year:${username.toLowerCase()}:${year}`;
}

function isRecap(value: unknown): value is Recap {
  if (typeof value !== "object" || value === null) return false;
  const recap = value as Partial<Recap>;
  return (
    typeof recap.slug === "string" &&
    typeof recap.username === "string" &&
    typeof recap.year === "number" &&
    typeof recap.createdAt === "string" &&
    typeof recap.stats === "object" &&
    recap.stats !== null &&
    typeof recap.persona === "object" &&
    recap.persona !== null &&
    typeof recap.persona.personaName === "string" &&
    typeof recap.persona.story === "string" &&
    Array.isArray(recap.persona.personaReasons)
  );
}

function isIndexEntry(value: unknown): value is RecapIndexEntry {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Partial<RecapIndexEntry>).slug === "string"
  );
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
  constructor(private readonly store: RecapStore) {}

  async findByUsernameAndYear(username: string, year: number): Promise<Recap | null> {
    const entry = await this.store.get(indexKey(username, year), { type: "json" });
    if (!isIndexEntry(entry)) return null;
    return this.findBySlug(entry.slug);
  }

  async findBySlug(slug: string): Promise<Recap | null> {
    const recap = await this.store.get(slug, { type: "json" });
    return isRecap(recap) ? recap : null;
  }

  async insert(recap: Recap): Promise<Recap> {
    const existing = await this.findByUsernameAndYear(recap.username, recap.year);
    if (existing) return existing;

    await this.store.setJSON(recap.slug, recap);

    // Claim the username and year index only if nobody else has. If a
    // concurrent request won the race, return its recap and remove ours,
    // matching the old unique constraint on (username, year).
    const claim = await this.store.setJSON(
      indexKey(recap.username, recap.year),
      { slug: recap.slug } satisfies RecapIndexEntry,
      { onlyIfNew: true },
    );
    if (!claim.modified) {
      const winner = await this.findByUsernameAndYear(recap.username, recap.year);
      if (winner && winner.slug !== recap.slug) {
        await this.store.delete(recap.slug);
        return winner;
      }
    }

    return recap;
  }
}
