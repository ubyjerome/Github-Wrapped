import { describe, expect, it, vi } from "vitest";
import type { Recap } from "../shared/recap";
import { createRecap } from "../server/pipeline";
import { RecapRepository, makeSlug } from "../server/recapRepository";

function sampleRecap(): Recap {
  return {
    slug: "abcd1234",
    username: "octocat",
    year: 2026,
    avatarUrl: null,
    displayName: "The Octocat",
    stats: {
      year: 2026,
      totalContributions: 10,
      activeDays: 2,
      reposTouched: 1,
      busiestMonth: { key: "2026-01", month: 0, label: "January", contributions: 10 },
      monthlyContributions: [],
      busiestDay: { date: "2026-01-02", contributions: 6 },
      longestStreak: { days: 2, start: "2026-01-01", end: "2026-01-02" },
      topLanguages: [],
      topRepos: [],
      totalCommits: 7,
      weeks: [],
      calendarStart: "2026-01-01",
    },
    persona: {
      personaName: "The Early Bird",
      story: "One. Two. Three. Four.",
      personaReasons: ["a", "b", "c"],
    },
    createdAt: "2026-12-14T00:00:00.000Z",
  };
}

describe("cached recap", () => {
  it("returns the saved recap without calling GitHub or AI again", async () => {
    const saved = sampleRecap();
    const repository = {
      findByUsernameAndYear: vi.fn().mockResolvedValue(saved),
      insert: vi.fn(),
    };
    const fetchGitHub = vi.fn();
    const generatePersona = vi.fn();

    const result = await createRecap(
      { username: "octocat" },
      {
        repository,
        fetchGitHub,
        generatePersona,
        now: () => new Date("2026-12-14T12:00:00Z"),
      },
    );

    expect(result).toBe(saved);
    expect(repository.findByUsernameAndYear).toHaveBeenCalledWith("octocat", 2026);
    expect(fetchGitHub).not.toHaveBeenCalled();
    expect(generatePersona).not.toHaveBeenCalled();
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it("runs the full pipeline on a miss and stores the result", async () => {
    const repository = {
      findByUsernameAndYear: vi.fn().mockResolvedValue(null),
      insert: vi.fn(async (recap: Recap) => recap),
    };
    const fetchGitHub = vi.fn().mockResolvedValue({
      login: "octocat",
      name: null,
      avatarUrl: null,
      calendarStart: "2026-01-01",
      calendarDays: [
        { date: "2026-01-01", contributionCount: 2 },
        { date: "2026-01-02", contributionCount: 3 },
      ],
      totalContributions: 5,
      restrictedContributions: 0,
      reposTouched: 1,
      totalCommitContributions: 4,
      repoCommits: [],
      languagesByRepo: [],
    });
    const generatePersona = vi.fn().mockResolvedValue({
      personaName: "The Test Pilot",
      story: "One. Two. Three. Four.",
      personaReasons: ["a", "b", "c"],
    });

    const result = await createRecap(
      { username: "octocat" },
      {
        repository,
        fetchGitHub,
        generatePersona,
        now: () => new Date("2026-12-14T12:00:00Z"),
      },
    );

    expect(fetchGitHub).toHaveBeenCalledOnce();
    expect(fetchGitHub.mock.calls[0].slice(0, 3)).toEqual([
      "octocat",
      new Date("2025-12-14T12:00:00Z"),
      new Date("2026-12-14T12:00:00Z"),
    ]);
    expect(generatePersona).toHaveBeenCalledOnce();
    expect(repository.insert).toHaveBeenCalledOnce();
    expect(result.stats.activeDays).toBe(2);
    expect(result.stats.longestStreak.days).toBe(2);
    expect(result.slug).toHaveLength(8);
  });
});

describe("makeSlug", () => {
  it("produces 8 lowercase alphanumeric characters", () => {
    const slug = makeSlug(() => 0.5);
    expect(slug).toMatch(/^[a-z0-9]{8}$/);
  });
});

describe("RecapRepository", () => {
  it("queries by slug and maps the row into a recap", async () => {
    const row = {
      slug: "abcd1234",
      username: "octocat",
      year: 2026,
      avatar_url: null,
      display_name: null,
      stats: sampleRecap().stats,
      persona: sampleRecap().persona,
      persona_name: "The Early Bird",
      story: "One. Two. Three. Four.",
      persona_reasons: ["a", "b", "c"],
      created_at: new Date("2026-12-14T00:00:00Z"),
    };
    const db = { query: vi.fn().mockResolvedValue({ rows: [row] }) };
    const repo = new RecapRepository(db);

    const recap = await repo.findBySlug("abcd1234");

    expect(db.query).toHaveBeenCalledWith(expect.stringContaining("WHERE slug = $1"), [
      "abcd1234",
    ]);
    expect(recap?.persona.personaName).toBe("The Early Bird");
    expect(recap?.createdAt).toBe("2026-12-14T00:00:00.000Z");
  });

  it("returns null when nothing matches", async () => {
    const db = { query: vi.fn().mockResolvedValue({ rows: [] }) };
    const repo = new RecapRepository(db);
    expect(await repo.findBySlug("zzzzzzzz")).toBeNull();
  });
});
