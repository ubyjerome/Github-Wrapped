import type { Config, Context } from "@netlify/functions";
import { AppError, errors } from "../../server/errors";
import { getQueryRunner } from "../../server/db";
import { RecapRepository } from "../../server/recapRepository";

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
  console.error("[github-wrapped] Unexpected error in GET /api/recaps/:slug:", error);
  const fallback = errors.internal();
  return json({ error: { code: fallback.code, message: fallback.message } }, fallback.status);
}

export default async (req: Request, context: Context): Promise<Response> => {
  if (req.method !== "GET") {
    return json({ error: { code: "METHOD_NOT_ALLOWED", message: "Use GET." } }, 405);
  }

  const slug = context.params.slug;
  if (!slug || !/^[a-z0-9]{8}$/.test(slug)) {
    return errorResponse(errors.notFound());
  }

  try {
    let repository;
    try {
      repository = new RecapRepository(getQueryRunner());
    } catch (error) {
      console.error("[github-wrapped] Netlify Database is not configured:", error);
      throw errors.databaseUnavailable();
    }

    const recap = await repository.findBySlug(slug);
    if (!recap) throw errors.notFound();

    return json(recap);
  } catch (error) {
    return errorResponse(error);
  }
};

export const config: Config = {
  path: "/api/recaps/:slug",
  method: "GET",
};
