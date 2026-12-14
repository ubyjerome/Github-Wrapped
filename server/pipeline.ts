import type { Recap } from "../shared/recap";
import { fetchGitHubYear } from "./github";
import { computeStats } from "./stats";
import { generatePersona } from "./ai";
import { makeSlug, RecapRepository } from "./recapRepository";
import { errors } from "./errors";

export interface RecapDeps {
  repository: Pick<RecapRepository, "findByUsernameAndYear" | "insert">;
  fetchGitHub?: typeof fetchGitHubYear;
  generatePersona?: typeof generatePersona;
  now?: () => Date;
}

export interface CreateRecapInput {
  username: string;
  year: number;
}

export const USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export function normalizeUsername(raw: unknown): string {
  if (typeof raw !== "string") throw errors.invalidUsername();
  const username = raw.trim().replace(/^@/, "");
  if (!USERNAME_PATTERN.test(username)) throw errors.invalidUsername();
  return username;
}

export function normalizeYear(raw: unknown, now: Date): number {
  const currentYear = now.getUTCFullYear();
  if (raw === undefined || raw === null || raw === "") return currentYear;
  const year = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isInteger(year) || year < 2008 || year > currentYear) throw errors.invalidYear();
  return year;
}

export async function createRecap(input: CreateRecapInput, deps: RecapDeps): Promise<Recap> {
  const cached = await deps.repository.findByUsernameAndYear(input.username, input.year);
  if (cached) return cached;

  const fetchGitHub = deps.fetchGitHub ?? fetchGitHubYear;
  const writePersona = deps.generatePersona ?? generatePersona;
  const now = (deps.now ?? (() => new Date()))();

  const github = await fetchGitHub(input.username, input.year, process.env, now);
  const stats = computeStats({
    year: input.year,
    calendarStart: github.calendarStart,
    calendarDays: github.calendarDays,
    totalContributions: github.totalContributions,
    restrictedContributions: github.restrictedContributions,
    reposTouched: github.reposTouched,
    totalCommitContributions: github.totalCommitContributions,
    repoCommits: github.repoCommits,
    languagesByRepo: github.languagesByRepo,
  });

  const persona = await writePersona(github.login, input.year, stats, process.env);

  const recap: Recap = {
    slug: makeSlug(),
    username: github.login,
    year: input.year,
    avatarUrl: github.avatarUrl,
    displayName: github.name,
    stats,
    persona,
    createdAt: now.toISOString(),
  };

  return deps.repository.insert(recap);
}
