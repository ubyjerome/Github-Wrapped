import type { Config } from "@netlify/functions";
import { AppError, errors } from "../../server/errors";
import { getQueryRunner } from "../../server/db";
import { RecapRepository } from "../../server/recapRepository";
import { createRecap, normalizeUsername } from "../../server/pipeline";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function errorResponse(error: unknown): Response {
  if (error instanceof AppError) {
    return json({ error: { code: error.code, message: error.message } }, error.status);
  }
  console.error("[github-wrapped] Unexpected error in POST /api/recaps:", error);
  const fallback = errors.internal();
  return json({ error: { code: fallback.code, message: fallback.message } }, fallback.status);
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return json({ error: { code: "METHOD_NOT_ALLOWED", message: "Use POST." } }, 405);
  }

  let body: { username?: unknown };
  try {
    body = (await req.json()) as { username?: unknown };
  } catch {
    return errorResponse(errors.invalidUsername());
  }

  try {
    const username = normalizeUsername(body.username);

    let repository;
    try {
      repository = new RecapRepository(getQueryRunner());
    } catch (error) {
      console.error("[github-wrapped] Netlify Database is not configured:", error);
      throw errors.databaseUnavailable();
    }

    const recap = await createRecap({ username }, { repository });
    return json({ slug: recap.slug, personaName: recap.persona.personaName }, 201);
  } catch (error) {
    return errorResponse(error);
  }
};

export const config: Config = {
  path: "/api/recaps",
  method: "POST",
};
