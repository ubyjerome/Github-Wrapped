import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn();
const constructed = vi.fn();

vi.mock("openai", () => ({
  default: class {
    chat = { completions: { create } };
    constructor(public options?: unknown) {
      constructed(options);
    }
  },
}));

import { generatePersona } from "../server/ai";
import { AppError } from "../server/errors";
import type { RecapStats } from "../shared/recap";

const stats: RecapStats = {
  year: 2026,
  totalContributions: 100,
  activeDays: 20,
  reposTouched: 3,
  busiestMonth: { key: "2026-03", month: 2, label: "March", contributions: 40 },
  monthlyContributions: [],
  busiestDay: { date: "2026-03-05", contributions: 12 },
  longestStreak: { days: 9, start: "2026-03-01", end: "2026-03-09" },
  topLanguages: [],
  topRepos: [],
  totalCommits: 50,
  weeks: [],
  calendarStart: "2026-01-01",
};

const env = { OPENAI_API_KEY: "test-key", OPENAI_BASE_URL: "http://gateway.test" } as NodeJS.ProcessEnv;

const good = {
  personaName: "The Steady Builder",
  story: "You made 100 contributions across 20 active days. March was your busiest month with 40. Your longest streak reached 9 days. That is steady, deliberate effort.",
  personaReasons: ["100 contributions", "20 active days", "9 day streak"],
};

function completion(content: unknown) {
  return { choices: [{ message: { content: JSON.stringify(content) } }] };
}

describe("generatePersona", () => {
  beforeEach(() => {
    create.mockReset();
    constructed.mockReset();
  });
  afterEach(() => vi.clearAllMocks());

  it("returns the persona when the first response is valid", async () => {
    create.mockResolvedValueOnce(completion(good));
    const persona = await generatePersona("octocat", 2026, stats, env);
    expect(persona.personaName).toBe("The Steady Builder");
    expect(create).toHaveBeenCalledOnce();
  });

  it("retries once with a stricter prompt when validation fails", async () => {
    create
      .mockResolvedValueOnce(completion({ ...good, story: "Too short." }))
      .mockResolvedValueOnce(completion(good));

    const persona = await generatePersona("octocat", 2026, stats, env);

    expect(create).toHaveBeenCalledTimes(2);
    const secondSystem = create.mock.calls[1][0].messages[0].content as string;
    expect(secondSystem).toMatch(/rejected by our validator/);
    expect(persona.story).toContain("100 contributions");
  });

  it("throws a clear error when both attempts are invalid", async () => {
    create
      .mockResolvedValueOnce(completion({ personaName: "x", story: "no", personaReasons: [] }))
      .mockResolvedValueOnce(completion({ personaName: "x", story: "no", personaReasons: [] }));

    await expect(generatePersona("octocat", 2026, stats, env)).rejects.toMatchObject({
      code: "AI_INVALID_OUTPUT",
    });
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("uses the explicit gateway variables when the provider variables are missing", async () => {
    create.mockResolvedValueOnce(completion(good));
    const gatewayEnv = {
      NETLIFY_AI_GATEWAY_KEY: "gateway-key",
      NETLIFY_AI_GATEWAY_URL: "http://gateway.test",
    } as NodeJS.ProcessEnv;

    const persona = await generatePersona("octocat", 2026, stats, gatewayEnv);

    expect(persona.personaName).toBe("The Steady Builder");
    expect(constructed).toHaveBeenCalledWith({
      apiKey: "gateway-key",
      baseURL: "http://gateway.test",
    });
  });

  it("throws an AI_UNAVAILABLE setup error when the gateway env is missing", async () => {
    await expect(generatePersona("octocat", 2026, stats, {} as NodeJS.ProcessEnv)).rejects.toBeInstanceOf(
      AppError,
    );
    expect(create).not.toHaveBeenCalled();
  });

  it("wraps provider failures as AI_UNAVAILABLE", async () => {
    create.mockRejectedValueOnce(new Error("gateway exploded"));
    await expect(generatePersona("octocat", 2026, stats, env)).rejects.toMatchObject({
      code: "AI_UNAVAILABLE",
    });
  });
});
