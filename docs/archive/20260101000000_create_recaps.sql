CREATE TABLE IF NOT EXISTS recaps (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL,
  year INTEGER NOT NULL,
  avatar_url TEXT,
  display_name TEXT,
  stats JSONB NOT NULL,
  persona JSONB NOT NULL,
  persona_name TEXT NOT NULL,
  story TEXT NOT NULL,
  persona_reasons JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT recaps_username_year_unique UNIQUE (username, year)
);

CREATE INDEX IF NOT EXISTS recaps_username_year_idx ON recaps (lower(username), year);
