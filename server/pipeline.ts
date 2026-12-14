import type { Recap } from "../shared/recap";
import { fetchGitHubWindow } from "./github";
import { computeStats } from "./stats";
import { generatePersona } from "./ai";
import { makeSlug, RecapRepository } from "./recapRepository";
import { errors } from "./errors";

export interface RecapDeps {
  repository: Pick<RecapRepository, "findByUsernameAndYear" | "insert">;
  fetchGitHub?: typeof fetchGitHubWindow;
  generatePersona?: typeof generatePersona;
  now?: () => Date;
}

export interface CreateRecapInput {
  username: string;
}

export const USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export function normalizeUsername(raw: unknown): string {
  if (typeof raw !== "string") throw errors.invalidUsername();
  const username = raw.trim().replace(/^@/, "");
  if (!USERNAME_PATTERN.test(username)) throw errors.invalidUsername();
  return username;
}

export function rollingWindow(now: Date): { from: Date; to: Date } {
  const to = new Date(now);
  const from = new Date(now);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  return { from, to };
}

export async function createRecap(input: CreateRecapInput, deps: RecapDeps): Promise<Recap> {
  const now = (deps.now ?? (() => new Date()))();
  const { from, to } = rollingWindow(now);
  const cacheYear = to.getUTCFullYear();

  const cached = await deps.repository.findByUsernameAndYear(input.username, cacheYear);
  if (cached) return cached;

  const fetchGitHub = deps.fetchGitHub ?? fetchGitHubWindow;
  const writePersona = deps.generatePersona ?? generatePersona;

  const github = await fetchGitHub(input.username, from, to, process.env);
  const stats = computeStats({
    year: cacheYear,
    calendarStart: github.calendarStart,
    calendarDays: github.calendarDays,
    totalContributions: github.totalContributions,
    restrictedContributions: github.restrictedContributions,
    reposTouched: github.reposTouched,
    totalCommitContributions: github.totalCommitContributions,
    repoCommits: github.repoCommits,
    languagesByRepo: github.languagesByRepo,
  });

  const persona = await writePersona(github.login, cacheYear, stats, process.env);

  const recap: Recap = {
    slug: makeSlug(),
    username: github.login,
    year: cacheYear,
    avatarUrl: github.avatarUrl,
    displayName: github.name,
    stats,
    persona,
    createdAt: now.toISOString(),
  };

  return deps.repository.insert(recap);
}
