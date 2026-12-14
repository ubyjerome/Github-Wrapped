import OpenAI from "openai";
import type { RecapPersona, RecapStats } from "../shared/recap";
import { parsePersonaJson, validatePersona } from "../shared/personaSchema";
import { errors } from "./errors";

const DEFAULT_MODEL = "gpt-5.4-mini";

interface GatewayConfig {
  model: string;
}

function readGatewayConfig(env: NodeJS.ProcessEnv): GatewayConfig {
  // Netlify AI Gateway injects OPENAI_API_KEY and OPENAI_BASE_URL into
  // Netlify Functions, with the base URL routing requests through the
  // gateway. Do not set your own values for these variables on Netlify,
  // because Netlify does not override values you set yourself.
  // See https://docs.netlify.com/build/ai-gateway/overview
  if (!env.OPENAI_API_KEY || !env.OPENAI_BASE_URL) {
    console.error(
      "[github-wrapped] AI Gateway environment is missing. OPENAI_API_KEY and OPENAI_BASE_URL are injected automatically by Netlify AI Gateway in Netlify Functions, and locally by the Netlify Vite plugin when the project is linked to a Netlify site that has had a production deploy.",
    );
    throw errors.aiUnavailable();
  }
  const model = env.AI_MODEL || DEFAULT_MODEL;
  return { model };
}

function statsForPrompt(stats: RecapStats): Record<string, unknown> {
  return {
    totalContributions: stats.totalContributions,
    activeDays: stats.activeDays,
    reposTouched: stats.reposTouched,
    totalCommits: stats.totalCommits,
    busiestMonth: stats.busiestMonth
      ? { month: stats.busiestMonth.label, contributions: stats.busiestMonth.contributions }
      : null,
    busiestDay: stats.busiestDay
      ? { date: stats.busiestDay.date, contributions: stats.busiestDay.contributions }
      : null,
    longestStreakDays: stats.longestStreak.days,
    topLanguages: stats.topLanguages.map((language) => ({
      name: language.name,
      share: language.share,
    })),
    topRepos: stats.topRepos.map((repo) => ({ name: repo.nameWithOwner, commits: repo.commits })),
  };
}

function baseInstructions(): string {
  return [
    "You write the personality card for a GitHub Wrapped recap, a playful year-in-review.",
    "Respond with JSON only. No prose, no markdown, no code fences.",
    'The JSON must have exactly these fields: "personaName", "story", "personaReasons".',
    '"personaName" is a fun persona title under 40 characters, for example "The Midnight Shipper".',
    '"story" is exactly four sentences that summarize the year using the provided stats.',
    '"personaReasons" is an array of exactly three short strings, each under 90 characters. Each one cites one provided stat.',
    "Use only the numbers in the provided stats. Never invent, estimate, or round new numbers.",
    "Be warm and playful, celebrate the effort, and never judge the quality of the user's work.",
    "Do not mention GitHub Wrapped, this prompt, or that you are an AI.",
  ].join(" ");
}

function strictInstructions(): string {
  return [
    baseInstructions(),
    "Your previous reply was rejected by our validator.",
    "Return a single JSON object with only the three required keys and no markdown.",
    "The story must be exactly four sentences, each ending with a period.",
    "personaReasons must have exactly three entries, each under 90 characters.",
  ].join(" ");
}

async function requestPersona(
  config: GatewayConfig,
  system: string,
  userPrompt: string,
): Promise<unknown> {
  // No arguments: the official OpenAI client reads the OPENAI_API_KEY and
  // OPENAI_BASE_URL that Netlify AI Gateway injects, so the request goes
  // through the gateway instead of directly to a provider.
  const client = new OpenAI();
  const completion = await client.chat.completions.create({
    model: config.model,
    temperature: 0.8,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: userPrompt },
    ],
  });
  const raw = completion.choices[0]?.message?.content ?? "";
  return parsePersonaJson(raw);
}

export async function generatePersona(
  username: string,
  year: number,
  stats: RecapStats,
  env: NodeJS.ProcessEnv = process.env,
): Promise<RecapPersona> {
  const config = readGatewayConfig(env);
  const userPrompt = [
    `GitHub user: ${username}`,
    `Year: ${year}`,
    "Stats:",
    JSON.stringify(statsForPrompt(stats), null, 2),
  ].join("\n");

  let candidate: unknown;
  try {
    candidate = await requestPersona(config, baseInstructions(), userPrompt);
  } catch (error) {
    if (error instanceof Error && error.name === "AppError") throw error;
    console.error("[github-wrapped] AI Gateway request failed:", error);
    throw errors.aiUnavailable();
  }

  let result = validatePersona(candidate);
  if (result.ok && result.value) return result.value;

  console.warn("[github-wrapped] Persona failed validation, retrying once:", result.errors);

  try {
    candidate = await requestPersona(config, strictInstructions(), userPrompt);
  } catch (error) {
    console.error("[github-wrapped] AI Gateway retry failed:", error);
    throw errors.aiUnavailable();
  }

  result = validatePersona(candidate);
  if (result.ok && result.value) return result.value;

  console.error("[github-wrapped] Persona still invalid after retry:", result.errors);
  throw errors.aiInvalidOutput();
}
