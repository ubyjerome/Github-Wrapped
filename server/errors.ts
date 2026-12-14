import { ERROR_CODES, type ErrorCode } from "../shared/recap";

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;

  constructor(code: ErrorCode, message: string, status = 400) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
  }
}

export const errors = {
  invalidUsername: () =>
    new AppError(
      ERROR_CODES.INVALID_USERNAME,
      "That does not look like a GitHub username. Use letters, numbers, and single hyphens.",
      400,
    ),
  invalidYear: () =>
    new AppError(ERROR_CODES.INVALID_YEAR, "Pick a year between 2008 and the current year.", 400),
  userNotFound: (username: string) =>
    new AppError(
      ERROR_CODES.USER_NOT_FOUND,
      `We could not find a GitHub user called "${username}". Check the spelling and try again.`,
      404,
    ),
  rateLimited: () =>
    new AppError(
      ERROR_CODES.GITHUB_RATE_LIMIT,
      "GitHub is rate limiting us right now. Wait a minute, then try again.",
      429,
    ),
  privateProfile: (username: string) =>
    new AppError(
      ERROR_CODES.GITHUB_PRIVATE_PROFILE,
      `"${username}" keeps their profile private, so there is no public activity to wrap.`,
      403,
    ),
  githubUnauthorized: () =>
    new AppError(
      ERROR_CODES.GITHUB_UNAUTHORIZED,
      "GitHub rejected our credentials. The server's GITHUB_TOKEN needs to be valid.",
      502,
    ),
  githubError: (detail?: string) =>
    new AppError(
      ERROR_CODES.GITHUB_ERROR,
      `GitHub did not answer as expected.${detail ? ` ${detail}` : ""} Try again in a moment.`,
      502,
    ),
  aiUnavailable: () =>
    new AppError(
      ERROR_CODES.AI_UNAVAILABLE,
      "Our storyteller is unavailable right now, so we could not finish your recap. Try again shortly.",
      503,
    ),
  aiInvalidOutput: () =>
    new AppError(
      ERROR_CODES.AI_INVALID_OUTPUT,
      "The storyteller produced something we could not use. Try again and we will ask for a fresh take.",
      502,
    ),
  notFound: () =>
    new AppError(ERROR_CODES.NOT_FOUND, "That recap does not exist or has been removed.", 404),
  databaseUnavailable: () =>
    new AppError(
      ERROR_CODES.DATABASE_UNAVAILABLE,
      "Recap storage is not configured on this server. Set NETLIFY_DB_URL or run through Netlify.",
      503,
    ),
  internal: (detail?: string) =>
    new AppError(
      ERROR_CODES.INTERNAL,
      `Something went wrong on our side.${detail ? ` ${detail}` : ""} Try again in a moment.`,
      500,
    ),
};
