# GitHub Wrapped

A mobile-first web app that turns a GitHub user's year into a short, animated, swipeable recap with an AI-written persona and story.

- **Frontend:** React, Vite, TypeScript, Tailwind CSS v4, React Router (BrowserRouter)
- **Backend:** Netlify Functions (TypeScript)
- **AI:** Netlify AI Gateway, called with the official OpenAI client (`openai` package) and a directly served Gateway model. See https://docs.netlify.com/build/ai-gateway/overview
- **Storage:** Netlify Blobs (site-wide store named `recaps`). See https://docs.netlify.com/build/data-and-storage/netlify-blobs/

## How it works

1. The home page sends `POST /api/recaps` with a username.
2. The function checks Netlify Blobs for a cached recap for that username and the current year, using an index entry keyed by username and year. If one exists, it returns its slug immediately.
3. Otherwise it fetches the rolling year of data from the GitHub GraphQL API, computes deterministic stats in code, asks Netlify AI Gateway for a persona and story as JSON, validates that JSON, and stores the recap in Netlify Blobs under its slug.
4. The browser opens `/r/:slug`, which loads the stored recap with `GET /api/recaps/:slug`. That endpoint never calls GitHub or the AI.

If the AI call fails or returns invalid output twice, the recap is not created or shown.

## Setup

```bash
npm install
cp .env.example .env
# fill in .env (see below)
```

### Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `GITHUB_TOKEN` or `GITHUB_FG_TOKEN` | server only | Fine-grained GitHub token with read access to public data (a classic token with `read:user` also works). Set one of the two names. |
| `OPENAI_API_KEY`, `OPENAI_BASE_URL` | server only | Injected automatically by Netlify AI Gateway into Netlify Functions, and locally by the Netlify Vite plugin when the project is linked. The OpenAI client reads them with no arguments, and the base URL routes the request through AI Gateway. Do not set your own values on Netlify, because Netlify does not override values you set yourself. |
| `NETLIFY_AI_GATEWAY_KEY`, `NETLIFY_AI_GATEWAY_URL` | server only | Always injected by Netlify AI Gateway. The code uses them only as a fallback if the provider variables above are missing or shadowed by user-set values. |
| `AI_MODEL` | server only | Optional AI Gateway model id for the persona. Defaults to `gpt-5.4-mini`, which AI Gateway serves directly. |

Netlify Blobs needs no environment variables and no provisioning step. The `recaps` store is created automatically on first write, and the Netlify Vite plugin emulates it locally.

Never commit real values. `.env` is gitignored, and every value in `.env.example` is empty.

### Local development

```bash
npm run dev
```

This runs the Vite dev server with the `@netlify/vite-plugin`, which emulates Netlify Functions, Netlify Blobs, redirects, and AI Gateway environment injection. Open http://localhost:5173.

> Locally, AI Gateway variables are only injected when the project is linked to a Netlify site that has had at least one production deploy. Until then the persona step returns an AI unavailable error, while the rest of the pipeline can still be exercised with the tests.

### Testing with a public username

Try `octocat`, `torvalds`, or any public profile. A recap is cached per username and year, so re-running the same pair returns the saved result instantly.

## Testing

```bash
npm test        # vitest: stats, validator, AI retry, cached endpoint, Blobs repository
npm run typecheck
npm run build
```

## Deploying

1. Push the project to a Git repository and link it in Netlify (or run `netlify init`).
2. Build command `npm run build`, publish directory `client/dist`, functions directory `netlify/functions`. These are already set in `netlify.toml`, along with the `/api/*`, `/r/*`, and `/*` redirects in that order.
3. Set `GITHUB_TOKEN` (or `GITHUB_FG_TOKEN`) in the site environment variables. Do not set `OPENAI_API_KEY` or `OPENAI_BASE_URL` yourself, so Netlify AI Gateway can inject its own values.
4. Deploy. The first production deploy is required before AI Gateway activates, so generate the first recap after that deploy completes.

There is no database to create. An earlier version used a SQL table for recaps. That migration is kept for reference in `docs/archive/` and is not applied anywhere.

## Project layout

```
client/            React app (src/, public/)
docs/archive/      Archived SQL migration, not applied
netlify/functions/ POST /api/recaps, GET /api/recaps/:slug
server/            GitHub, stats, AI Gateway persona, Blobs repository, pipeline
shared/            Recap types and the persona JSON validator
```
