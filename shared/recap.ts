export interface LanguageShare {
  name: string;
  count: number;
  share: number;
  color: string;
}

export interface RepoCommits {
  nameWithOwner: string;
  commits: number;
  url: string;
}

export interface MonthBucket {
  month: number;
  label: string;
  contributions: number;
}

export interface RecapStats {
  year: number;
  totalContributions: number;
  activeDays: number;
  reposTouched: number;
  busiestMonth: MonthBucket | null;
  monthlyContributions: MonthBucket[];
  busiestDay: { date: string; contributions: number } | null;
  longestStreak: { days: number; start: string | null; end: string | null };
  topLanguages: LanguageShare[];
  topRepos: RepoCommits[];
  totalCommits: number;
  weeks: number[][];
  calendarStart: string;
}

export interface RecapPersona {
  personaName: string;
  story: string;
  personaReasons: string[];
}

export interface Recap {
  slug: string;
  username: string;
  year: number;
  avatarUrl: string | null;
  displayName: string | null;
  stats: RecapStats;
  persona: RecapPersona;
  createdAt: string;
}

export interface RecapSummary {
  slug: string;
  username: string;
  year: number;
  personaName: string;
  createdAt: string;
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}

export const ERROR_CODES = {
  INVALID_USERNAME: "INVALID_USERNAME",
  INVALID_YEAR: "INVALID_YEAR",
  USER_NOT_FOUND: "USER_NOT_FOUND",
  GITHUB_RATE_LIMIT: "GITHUB_RATE_LIMIT",
  GITHUB_PRIVATE_PROFILE: "GITHUB_PRIVATE_PROFILE",
  GITHUB_UNAUTHORIZED: "GITHUB_UNAUTHORIZED",
  GITHUB_ERROR: "GITHUB_ERROR",
  AI_UNAVAILABLE: "AI_UNAVAILABLE",
  AI_INVALID_OUTPUT: "AI_INVALID_OUTPUT",
  NOT_FOUND: "NOT_FOUND",
  DATABASE_UNAVAILABLE: "DATABASE_UNAVAILABLE",
  INTERNAL: "INTERNAL",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
