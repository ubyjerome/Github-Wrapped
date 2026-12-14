# GitHub Wrapped

A mobile-first web app that turns a GitHub user's year into a short, animated, swipeable recap with an AI-written persona and story.

- **Frontend:** React, Vite, TypeScript, Tailwind CSS v4, React Router (BrowserRouter)
- **Backend:** Netlify Functions (TypeScript)
- **AI:** Netlify AI Gateway (the OpenRouter model from `.env`, or any Gateway model)
- **Storage:** Netlify Database (Postgres)

## How it works

1. The home page sends `POST /api/recaps` with a username and year.
2. The function checks Netlify Database for a cached recap for that username and year. If one exists, it returns its slug immediately.
3. Otherwise it fetches the year's data from the GitHub GraphQL API, computes deterministic stats in code, asks the AI Gateway for a persona and story as JSON, validates that JSON, and stores the recap.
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
| `GITHUB_TOKEN` | server only | Fine-grained GitHub token with read access to public data (a classic token with `read:user` also works). `GITHUB_FG_TOKEN` is accepted as a fallback name. |
| `OPENAI_API_KEY`, `OPENAI_BASE_URL` | server only | Injected automatically by Netlify AI Gateway in production and by the Netlify Vite plugin when the project is linked. |
| `OPENROUTER_API_KEY`, `OPENROUTER_BASE_URL` | server only | Alternative provider pair. If only `OPENROUTER_API_KEY` is set, the code defaults the base URL to `https://openrouter.ai/api/v1`. |
| `AI_MODEL` (or `OPENROUTER_MODEL`) | server only | Model id used for the persona. Defaults to `gpt-5.4-mini`. |
| `NETLIFY_DB_URL` | server only | Injected automatically by Netlify, and locally by the Netlify Vite plugin. |

Never commit real values. `.env` is gitignored.

### Local development

```bash
npm run dev
```

This runs the Vite dev server with the `@netlify/vite-plugin`, which emulates Netlify Functions, Netlify Database (a local Postgres), redirects, and AI Gateway environment injection. Open http://localhost:5173.

Apply the database migration to the local database once (and after any migration change):

```bash
npx netlify-cli database migrations apply
```

> The local database lives in `.netlify/db`. If `npm run dev` was never started, run it once first so the local database is created.

> Locally, AI Gateway variables are only injected when the project is linked to a Netlify site. Until then, set `OPENROUTER_API_KEY` (plus `OPENROUTER_MODEL`) or `OPENAI_API_KEY` and `OPENAI_BASE_URL` in `.env` to exercise the AI step.

### Testing with a public username

Try `octocat`, `torvalds`, or any public profile. The year defaults to the current year and can be changed on the home page. A recap is cached per username and year, so re-running the same pair returns the saved result instantly.

## Testing

```bash
npm test        # vitest: stats, validator, AI retry, cached endpoint
npm run typecheck
npm run build
```

## Deploying

1. Push the project to a Git repository and link it in Netlify (or run `netlify init`).
2. Build command `npm run build`, publish directory `client/dist`, functions directory `netlify/functions`. These are already set in `netlify.toml`.
3. Create the database in the Netlify UI (**Data & Storage > Database**) or with `netlify database init`. The migration in `netlify/database/migrations` is applied automatically on deploy.
4. Set `GITHUB_TOKEN` in the site environment variables. AI Gateway and Database variables are injected automatically.
5. Deploy. The first production deploy is required before AI Gateway activates.

## Project layout

```
client/            React app (src/, public/)
netlify/functions/ POST /api/recaps, GET /api/recaps/:slug
netlify/database/  SQL migrations
server/            GitHub, stats, AI, repository, pipeline
shared/            Recap types and the persona JSON validator
```
