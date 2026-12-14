import type { LanguageShare, MonthBucket, RecapStats, RepoCommits } from "../shared/recap";

export interface CalendarDay {
  date: string;
  contributionCount: number;
}

export interface RawRepoCommits {
  nameWithOwner: string;
  commits: number;
  url: string;
  primaryLanguage: string | null;
}

export interface RawRecapInput {
  year: number;
  calendarStart: string;
  calendarDays: CalendarDay[];
  totalContributions: number;
  restrictedContributions: number;
  reposTouched: number;
  totalCommitContributions: number;
  repoCommits: RawRepoCommits[];
  languagesByRepo: { language: string | null; count: number }[];
}

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Rust: "#dea584",
  Go: "#00add8",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Ruby: "#701516",
  PHP: "#4f5d95",
  Swift: "#f05138",
  Kotlin: "#a97bff",
  Dart: "#00b4ab",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Solidity: "#aa6746",
  Haskell: "#5e5086",
  Lua: "#000080",
  Zig: "#ec915c",
  Elixir: "#6e4a7e",
  Scala: "#c22d40",
  "Jupyter Notebook": "#da5b0b",
  MDX: "#fcb32c",
  SCSS: "#c6538c",
  Nix: "#7e7eff",
};

const FALLBACK_COLORS = ["#ffe066", "#8be9fd", "#ff79c6", "#50fa7b", "#bd93f9", "#ffb86c"];

export function languageColor(name: string, index = 0): string {
  return LANGUAGE_COLORS[name] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function toUtcDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function dayDiff(later: string, earlier: string): number {
  const diffMs = toUtcDate(later).getTime() - toUtcDate(earlier).getTime();
  return Math.round(diffMs / 86_400_000);
}

export function activeDays(days: CalendarDay[]): number {
  return days.filter((day) => day.contributionCount > 0).length;
}

export function monthlyContributions(days: CalendarDay[]): MonthBucket[] {
  const buckets = new Map<string, MonthBucket>();
  for (const day of days) {
    const date = toUtcDate(day.date);
    const month = date.getUTCMonth();
    const key = `${date.getUTCFullYear()}-${String(month + 1).padStart(2, "0")}`;
    const bucket = buckets.get(key) ?? {
      key,
      month,
      label: MONTH_LABELS[month],
      contributions: 0,
    };
    bucket.contributions += day.contributionCount;
    buckets.set(key, bucket);
  }
  return [...buckets.values()].sort((a, b) => a.key.localeCompare(b.key));
}

export function busiestMonth(months: MonthBucket[]): MonthBucket | null {
  const withActivity = months.filter((month) => month.contributions > 0);
  if (withActivity.length === 0) return null;
  return withActivity.reduce((best, month) =>
    month.contributions > best.contributions ? month : best,
  );
}

export function busiestDay(days: CalendarDay[]): { date: string; contributions: number } | null {
  const withActivity = days.filter((day) => day.contributionCount > 0);
  if (withActivity.length === 0) return null;
  const best = withActivity.reduce((top, day) =>
    day.contributionCount > top.contributionCount ? day : top,
  );
  return { date: best.date, contributions: best.contributionCount };
}

export function longestStreak(days: CalendarDay[]): {
  days: number;
  start: string | null;
  end: string | null;
} {
  const active = days
    .filter((day) => day.contributionCount > 0)
    .map((day) => day.date)
    .sort();

  let best = { days: 0, start: null as string | null, end: null as string | null };
  let runStart: string | null = null;
  let runEnd: string | null = null;
  let runLength = 0;

  for (const date of active) {
    if (runEnd !== null && dayDiff(date, runEnd) === 1) {
      runLength += 1;
      runEnd = date;
    } else {
      runLength = 1;
      runStart = date;
      runEnd = date;
    }
    if (runLength > best.days) {
      best = { days: runLength, start: runStart, end: runEnd };
    }
  }
  return best;
}

export function topLanguages(
  languagesByRepo: { language: string | null; count: number }[],
  limit = 3,
): LanguageShare[] {
  const totals = new Map<string, number>();
  for (const entry of languagesByRepo) {
    if (!entry.language) continue;
    totals.set(entry.language, (totals.get(entry.language) ?? 0) + entry.count);
  }
  const grand = [...totals.values()].reduce((sum, count) => sum + count, 0);
  if (grand === 0) return [];

  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([name, count], index) => ({
      name,
      count,
      share: Math.round((count / grand) * 1000) / 1000,
      color: languageColor(name, index),
    }));
}

export function topRepos(repos: RawRepoCommits[], limit = 3): RepoCommits[] {
  return repos
    .filter((repo) => repo.commits > 0)
    .sort((a, b) => b.commits - a.commits || a.nameWithOwner.localeCompare(b.nameWithOwner))
    .slice(0, limit)
    .map((repo) => ({ nameWithOwner: repo.nameWithOwner, commits: repo.commits, url: repo.url }));
}

export function toWeeks(days: CalendarDay[], calendarStart: string): number[][] {
  const byDate = new Map(days.map((day) => [day.date, day.contributionCount]));
  const weeks: number[][] = [];
  const start = toUtcDate(calendarStart);
  const leadingBlanks = start.getUTCDay();
  let current: number[] = new Array(leadingBlanks).fill(-1);

  const total = days.length;
  for (let index = 0; index < total; index += 1) {
    const day = days[index];
    current.push(byDate.get(day.date) ?? 0);
    if (current.length === 7) {
      weeks.push(current);
      current = [];
    }
  }
  if (current.length > 0) {
    while (current.length < 7) current.push(-1);
    weeks.push(current);
  }
  return weeks;
}

export function computeStats(input: RawRecapInput): RecapStats {
  const months = monthlyContributions(input.calendarDays);
  return {
    year: input.year,
    totalContributions: input.totalContributions,
    activeDays: activeDays(input.calendarDays),
    reposTouched: input.reposTouched,
    busiestMonth: busiestMonth(months),
    monthlyContributions: months,
    busiestDay: busiestDay(input.calendarDays),
    longestStreak: longestStreak(input.calendarDays),
    topLanguages: topLanguages(input.languagesByRepo),
    topRepos: topRepos(input.repoCommits),
    totalCommits: input.totalCommitContributions,
    weeks: toWeeks(input.calendarDays, input.calendarStart),
    calendarStart: input.calendarStart,
  };
}

export function formatMonthDay(date: string): string {
  const parsed = toUtcDate(date);
  return `${MONTH_LABELS[parsed.getUTCMonth()].slice(0, 3)} ${parsed.getUTCDate()}`;
}

export function formatFullDate(date: string): string {
  const parsed = toUtcDate(date);
  return `${MONTH_LABELS[parsed.getUTCMonth()]} ${parsed.getUTCDate()}, ${parsed.getUTCFullYear()}`;
}
