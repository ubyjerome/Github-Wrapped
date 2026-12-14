import { describe, expect, it } from "vitest";
import { countSentences, parsePersonaJson, validatePersona } from "../shared/personaSchema";

const good = {
  personaName: "The Midnight Shipper",
  story:
    "You shipped 412 contributions across 96 active days. March was your loudest month with 88 contributions. A 14 day streak carried you through the quiet weeks. TypeScript led the way, and you kept coming back to one repo. That is a lot of small, steady effort.",
  personaReasons: [
    "412 contributions across the year",
    "A 14 day streak, your longest",
    "TypeScript led your repos",
  ],
};

describe("validatePersona", () => {
  it("accepts a well formed persona", () => {
    const result = validatePersona(good);
    expect(result.ok).toBe(true);
    expect(result.value?.personaName).toBe("The Midnight Shipper");
  });

  it("rejects a persona name that is too long", () => {
    const result = validatePersona({ ...good, personaName: "x".repeat(41) });
    expect(result.ok).toBe(false);
    expect(result.errors.join(" ")).toMatch(/under 40 characters/);
  });

  it("rejects a story with too few sentences", () => {
    const result = validatePersona({ ...good, story: "Only one sentence here." });
    expect(result.ok).toBe(false);
    expect(result.errors.join(" ")).toMatch(/four to five sentences/);
  });

  it("rejects a reason list that is not exactly three entries", () => {
    const result = validatePersona({ ...good, personaReasons: ["one", "two"] });
    expect(result.ok).toBe(false);
    expect(result.errors.join(" ")).toMatch(/exactly 3 entries/);
  });

  it("rejects unexpected fields and non objects", () => {
    expect(validatePersona({ ...good, extra: true }).ok).toBe(false);
    expect(validatePersona("not json").ok).toBe(false);
    expect(validatePersona(null).ok).toBe(false);
  });
});

describe("parsePersonaJson", () => {
  it("extracts a JSON object wrapped in prose or fences", () => {
    const raw = "Here you go:\n```json\n" + JSON.stringify(good) + "\n```";
    expect(parsePersonaJson(raw)).toMatchObject({ personaName: good.personaName });
  });

  it("returns undefined for unparseable output", () => {
    expect(parsePersonaJson("no json here")).toBeUndefined();
    expect(parsePersonaJson("{broken")).toBeUndefined();
  });
});

describe("countSentences", () => {
  it("counts sentence-ending punctuation", () => {
    expect(countSentences("One. Two! Three? Four.")).toBe(4);
    expect(countSentences("No ending punctuation")).toBe(0);
  });
});
