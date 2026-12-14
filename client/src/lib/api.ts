import type { ApiErrorBody, Recap } from "../../../shared/recap";

export class ApiError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

async function readError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (body.error?.message) {
      return new ApiError(body.error.code ?? "UNKNOWN", body.error.message);
    }
  } catch {
    // fall through to a generic message
  }
  return new ApiError("UNKNOWN", `Request failed with status ${response.status}.`);
}

export async function createRecap(username: string, year?: number): Promise<{ slug: string }> {
  const response = await fetch("/api/recaps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, year }),
  });
  if (!response.ok) throw await readError(response);
  return (await response.json()) as { slug: string };
}

export async function getRecap(slug: string): Promise<Recap> {
  const response = await fetch(`/api/recaps/${slug}`);
  if (!response.ok) throw await readError(response);
  return (await response.json()) as Recap;
}
