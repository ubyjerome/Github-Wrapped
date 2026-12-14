import { describe, expect, it } from "vitest";
import {
  activeDays,
  busiestDay,
  busiestMonth,
  longestStreak,
  monthlyContributions,
  topLanguages,
  topRepos,
  toWeeks,
} from "../server/stats";

function calendar(startDate: string, counts: number[]) {
  const start = new Date(`${startDate}T00:00:00Z`);
  return counts.map((count, index) => {
    const date = new Date(start.getTime() + index * 86_400_000);
    return { date: date.toISOString().slice(0, 10), contributionCount: count };
  });
}

describe("activeDays", () => {
  it("counts only days with contributions", () => {
    const days = calendar("2026-01-01", [0, 1, 0, 3, 0, 0, 2]);
    expect(activeDays(days)).toBe(3);
  });
});

describe("longestStreak", () => {
  it("finds the longest consecutive run", () => {
    const days = calendar("2026-01-01", [1, 1, 1, 0, 2, 2, 0, 1, 1, 1, 1]);
    expect(longestStreak(days)).toEqual({
      days: 4,
      start: "2026-01-08",
      end: "2026-01-11",
    });
  });

  it("returns zero when there is no activity", () => {
    const days = calendar("2026-01-01", [0, 0, 0]);
    expect(longestStreak(days).days).toBe(0);
  });

  it("keeps the first run when two runs tie", () => {
    const days = calendar("2026-01-01", [1, 1, 0, 1, 1]);
    expect(longestStreak(days)).toMatchObject({ days: 2, start: "2026-01-01" });
  });
});

describe("busiest month", () => {
  it("buckets days by calendar month in order and picks the loudest", () => {
    const days = [
      ...calendar("2025-12-30", [1, 1, 1]), // Dec 30, Dec 31, Jan 1
      ...calendar("2026-03-01", [5, 5]),
    ];
    const months = monthlyContributions(days);
    expect(months.map((month) => month.key)).toEqual(["2025-12", "2026-01", "2026-03"]);
    expect(busiestMonth(months)).toMatchObject({ label: "March", contributions: 10 });
  });

  it("returns null when there is no activity", () => {
    const months = monthlyContributions(calendar("2026-01-01", [0, 0, 0]));
    expect(busiestMonth(months)).toBeNull();
  });
});

describe("busiest day", () => {
  it("returns the day with the highest count", () => {
    const days = calendar("2026-02-26", [0, 2, 9, 4]);
    expect(busiestDay(days)).toEqual({ date: "2026-02-28", contributions: 9 });
  });
});

describe("language ranking", () => {
  it("ranks languages by share of repos and keeps the top three", () => {
    const input = [
      { language: "TypeScript", count: 4 },
      { language: "Rust", count: 2 },
      { language: "TypeScript", count: 1 },
      { language: "Python", count: 1 },
      { language: "Go", count: 1 },
      { language: null, count: 1 },
    ];
    const ranked = topLanguages(input);
    expect(ranked).toHaveLength(3);
    expect(ranked[0]).toMatchObject({ name: "TypeScript", count: 5, share: 0.556 });
    expect(ranked.map((entry) => entry.name)).toEqual(["TypeScript", "Rust", "Go"]);
  });

  it("returns an empty list when no repo has a language", () => {
    expect(topLanguages([{ language: null, count: 2 }])).toEqual([]);
  });
});

describe("top repos", () => {
  it("sorts by commits and breaks ties by name", () => {
    const repos = [
      { nameWithOwner: "b/two", commits: 5, url: "", primaryLanguage: null },
      { nameWithOwner: "a/one", commits: 5, url: "", primaryLanguage: null },
      { nameWithOwner: "c/zero", commits: 0, url: "", primaryLanguage: null },
      { nameWithOwner: "d/four", commits: 9, url: "", primaryLanguage: null },
    ];
    expect(topRepos(repos).map((repo) => repo.nameWithOwner)).toEqual([
      "d/four",
      "a/one",
      "b/two",
    ]);
  });
});

describe("toWeeks", () => {
  it("pads the first week to the weekday of the start date", () => {
    // 2026-01-01 is a Thursday, so the first week has 4 leading blanks.
    const days = calendar("2026-01-01", [1, 0, 2, 3]);
    const weeks = toWeeks(days, "2026-01-01");
    expect(weeks[0].slice(0, 4)).toEqual([-1, -1, -1, -1]);
    expect(weeks[0].slice(4)).toEqual([1, 0, 2]);
    expect(weeks[1][0]).toBe(3);
  });
});
