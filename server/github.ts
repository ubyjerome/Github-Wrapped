import type { CalendarDay, RawRepoCommits } from "./stats";
import { errors } from "./errors";

const GRAPHQL_ENDPOINT = "https://api.github.com/graphql";

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string | null;
  contributionsCollection: {
    restrictedContributionsCount: number;
    totalCommitContributions: number;
    totalRepositoriesWithContributedCommits: number;
    contributionCalendar: {
      totalContributions: number;
      weeks: { contributionDays: CalendarDay[] }[];
    };
    commitContributionsByRepository: {
      repository: {
        nameWithOwner: string;
        url: string;
        primaryLanguage: { name: string } | null;
      };
      contributions: { totalCount: number };
    }[];
  };
  repositories: {
    nodes: {
      nameWithOwner: string;
      primaryLanguage: { name: string } | null;
      isFork: boolean;
    }[];
  };
}

export interface GitHubYearData {
  login: string;
  name: string | null;
  avatarUrl: string | null;
  calendarStart: string;
  calendarDays: CalendarDay[];
  totalContributions: number;
  restrictedContributions: number;
  reposTouched: number;
  totalCommitContributions: number;
  repoCommits: RawRepoCommits[];
  languagesByRepo: { language: string | null; count: number }[];
}

const YEAR_QUERY = `
query WrappedYear($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    name
    avatarUrl
    contributionsCollection(from: $from, to: $to) {
      restrictedContributionsCount
      totalCommitContributions
      totalRepositoriesWithContributedCommits
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        repository {
          nameWithOwner
          url
          primaryLanguage { name }
        }
        contributions { totalCount }
      }
    }
    repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes {
        nameWithOwner
        isFork
        primaryLanguage { name }
      }
    }
  }
}`;

interface GraphQLResponse<T> {
  data?: T;
  errors?: { type?: string; message: string }[];
}

function readToken(env: NodeJS.ProcessEnv): string | undefined {
  return env.GITHUB_TOKEN || env.GITHUB_FG_TOKEN || undefined;
}

async function graphql<T>(
  token: string,
  query: string,
  variables: Record<string, unknown>,
): Promise<GraphQLResponse<T>> {
  let response: Response;
  try {
    response = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "github-wrapped",
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch {
    throw errors.githubError("The network request failed.");
  }

  if (response.status === 401) throw errors.githubUnauthorized();
  if (response.status === 429) throw errors.rateLimited();
  if (response.status === 403) {
    const remaining = response.headers.get("x-ratelimit-remaining");
    if (remaining === "0") throw errors.rateLimited();
    throw errors.githubError("Access was forbidden.");
  }
  if (!response.ok) {
    throw errors.githubError(`GitHub returned status ${response.status}.`);
  }

  const body = (await response.json()) as GraphQLResponse<T>;
  if (body.errors && body.errors.length > 0 && !body.data) {
    const message = body.errors.map((error) => error.message).join(" ");
    if (/rate limit/i.test(message)) throw errors.rateLimited();
    throw errors.githubError(message.slice(0, 160));
  }
  return body;
}

export async function fetchGitHubYear(
  username: string,
  year: number,
  env: NodeJS.ProcessEnv = process.env,
  now: Date = new Date(),
): Promise<GitHubYearData> {
  const token = readToken(env);
  if (!token) {
    console.error(
      "[github-wrapped] GITHUB_TOKEN is not set. Add a fine-grained GitHub token with read access to public data to .env or the Netlify environment variables.",
    );
    throw errors.githubUnauthorized();
  }

  const from = `${year}-01-01T00:00:00Z`;
  const endOfYear = new Date(Date.UTC(year + 1, 0, 1));
  const isCurrentYear = now.getUTCFullYear() === year;
  const to = isCurrentYear ? now.toISOString() : endOfYear.toISOString().replace(".000Z", "Z");

  let body = await graphql<{ user: GitHubProfile | null }>(token, YEAR_QUERY, {
    login: username,
    from,
    to,
  });

  if (!body.data?.user) {
    throw errors.userNotFound(username);
  }

  const user = body.data.user;
  const collection = user.contributionsCollection;

  if (
    collection.restrictedContributionsCount > 0 &&
    collection.contributionCalendar.totalContributions === 0
  ) {
    throw errors.privateProfile(username);
  }

  const days: CalendarDay[] = collection.contributionCalendar.weeks.flatMap(
    (week) => week.contributionDays,
  );
  const calendarStart = days[0]?.date ?? `${year}-01-01`;

  const repoCommits: RawRepoCommits[] = collection.commitContributionsByRepository.map(
    (entry) => ({
      nameWithOwner: entry.repository.nameWithOwner,
      commits: entry.contributions.totalCount,
      url: entry.repository.url,
      primaryLanguage: entry.repository.primaryLanguage?.name ?? null,
    }),
  );

  if (days.length === 0) {
    throw errors.githubError("The contribution calendar came back empty.");
  }

  const languagesByRepo = user.repositories.nodes
    .filter((repo) => !repo.isFork)
    .map((repo) => ({ language: repo.primaryLanguage?.name ?? null, count: 1 }));

  return {
    login: user.login,
    name: user.name,
    avatarUrl: user.avatarUrl,
    calendarStart,
    calendarDays: days,
    totalContributions: collection.contributionCalendar.totalContributions,
    restrictedContributions: collection.restrictedContributionsCount,
    reposTouched: collection.totalRepositoriesWithContributedCommits,
    totalCommitContributions: collection.totalCommitContributions,
    repoCommits,
    languagesByRepo,
  };
}
