import type { RecapPersona } from "./recap";

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  value?: RecapPersona;
}

const MAX_NAME = 40;
const MAX_REASON = 90;
const MIN_REASONS = 3;

const SENTENCE_END = /[.!?](?:["')\]]+)?(?=\s|$)/g;

export function countSentences(text: string): number {
  const matches = text.trim().match(SENTENCE_END);
  return matches ? matches.length : 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validatePersona(input: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(input)) {
    return { ok: false, errors: ["Output must be a JSON object."] };
  }

  const extraKeys = Object.keys(input).filter(
    (key) => key !== "personaName" && key !== "story" && key !== "personaReasons",
  );
  if (extraKeys.length > 0) {
    errors.push(`Unexpected fields: ${extraKeys.join(", ")}.`);
  }

  const { personaName, story, personaReasons } = input;

  if (typeof personaName !== "string" || personaName.trim().length === 0) {
    errors.push("personaName must be a non-empty string.");
  } else if (personaName.length > MAX_NAME) {
    errors.push(`personaName must be under ${MAX_NAME} characters.`);
  }

  if (typeof story !== "string" || story.trim().length === 0) {
    errors.push("story must be a non-empty string.");
  } else {
    const sentences = countSentences(story);
    if (sentences < 4 || sentences > 5) {
      errors.push(`story must be four to five sentences, received ${sentences}.`);
    }
  }

  if (!Array.isArray(personaReasons)) {
    errors.push("personaReasons must be an array.");
  } else if (personaReasons.length !== MIN_REASONS) {
    errors.push(`personaReasons must contain exactly ${MIN_REASONS} entries.`);
  } else {
    personaReasons.forEach((reason, index) => {
      if (typeof reason !== "string" || reason.trim().length === 0) {
        errors.push(`personaReasons[${index}] must be a non-empty string.`);
      } else if (reason.length > MAX_REASON) {
        errors.push(`personaReasons[${index}] must be under ${MAX_REASON} characters.`);
      }
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: [],
    value: {
      personaName: (personaName as string).trim(),
      story: (story as string).trim(),
      personaReasons: (personaReasons as string[]).map((reason) => reason.trim()),
    },
  };
}

export function parsePersonaJson(raw: string): unknown {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    return undefined;
  }
  try {
    return JSON.parse(trimmed.slice(start, end + 1));
  } catch {
    return undefined;
  }
}
