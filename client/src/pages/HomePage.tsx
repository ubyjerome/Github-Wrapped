import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SolidBackground from "../components/SolidBackground";
import BrandMark from "../components/BrandMark";
import { HOME_THEME } from "../components/theme";
import { createRecap, ApiError } from "../lib/api";

const STEPS = [
  "Knocking on GitHub",
  "Counting contributions",
  "Finding your streaks",
  "Ranking languages",
  "Writing your story",
];

const FRIENDLY_ERRORS: Record<string, string> = {
  USER_NOT_FOUND: "We could not find that GitHub user. Check the spelling and try again.",
  GITHUB_RATE_LIMIT: "GitHub is rate limiting us. Give it a minute, then try again.",
  GITHUB_PRIVATE_PROFILE: "That profile is private, so there is no public activity to wrap.",
  GITHUB_UNAUTHORIZED: "The server's GitHub token is not set up correctly.",
  AI_UNAVAILABLE: "Our storyteller is unavailable right now. Try again shortly.",
  AI_INVALID_OUTPUT: "The storyteller gave us something unusable. Try again for a fresh take.",
  DATABASE_UNAVAILABLE: "Recap storage is not configured on this server.",
};

export default function HomePage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const theme = HOME_THEME;
  const years = useMemo(() => {
    const current = new Date().getFullYear();
    return Array.from({ length: 6 }, (_, offset) => current - offset);
  }, []);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => {
      setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
    }, 2200);
    return () => clearInterval(timer);
  }, [loading]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    const trimmed = username.trim().replace(/^@/, "");
    if (!trimmed) {
      setError("Enter a GitHub username to get started.");
      return;
    }
    setError(null);
    setLoading(true);
    setStep(0);
    try {
      const { slug } = await createRecap(trimmed, year);
      navigate(`/r/${slug}`);
    } catch (caught) {
      const code = caught instanceof ApiError ? caught.code : "UNKNOWN";
      setError(
        FRIENDLY_ERRORS[code] ??
          (caught instanceof Error ? caught.message : "Something went wrong. Try again."),
      );
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-6">
        <SolidBackground theme={theme} />
        <div className="relative z-10 flex w-full max-w-sm flex-col" style={{ color: theme.ink }}>
          <span className="text-sm font-extrabold" style={{ opacity: 0.8 }}>
            One moment
          </span>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl [line-height:1.05]">
            Wrapping @{username.replace(/^@/, "")}
          </h1>
          <p className="mt-3 min-h-6 text-base font-bold" aria-live="polite">
            {STEPS[step]}...
          </p>
          <div className="mt-6 h-2.5 w-full" style={{ backgroundColor: theme.chip }}>
            <div
              className="h-full transition-all duration-700"
              style={{
                width: `${((step + 1) / STEPS.length) * 100}%`,
                backgroundColor: theme.accent,
              }}
            />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      className="relative flex min-h-dvh flex-col justify-between overflow-hidden px-6 py-6"
      style={{ color: theme.ink }}
    >
      <SolidBackground theme={theme} />
      <div className="relative z-10 flex items-center justify-between">
        <BrandMark color={theme.ink} />
        <span
          className="rounded-full px-3 py-1 text-xs font-extrabold"
          style={{ backgroundColor: theme.chip }}
        >
          Recap {year}
        </span>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col py-8">
        <p className="text-sm font-extrabold" style={{ opacity: 0.8 }}>
          No login. Public data only.
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-[40px] [line-height:0.98]">
          Your GitHub year, in cards.
        </h1>
        <p className="mt-4 max-w-sm text-base font-bold" style={{ opacity: 0.88 }}>
          Enter a username. Get a swipeable recap of commits, streaks, languages, and a persona
          written just for you.
        </p>

        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3">
          <label htmlFor="username" className="text-sm font-extrabold">
            GitHub username
          </label>
          <input
            id="username"
            name="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="octocat"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            className="min-h-12 w-full rounded-full bg-white px-5 text-base font-bold text-[#111111] placeholder:text-[#777777] focus:outline-none focus:ring-4"
            style={{ ["--tw-ring-color" as string]: theme.accent }}
          />
          <label htmlFor="year" className="mt-1 text-sm font-extrabold">
            Year
          </label>
          <select
            id="year"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="min-h-12 w-full appearance-none rounded-full bg-white px-5 text-base font-bold text-[#111111] focus:outline-none focus:ring-4"
            style={{ ["--tw-ring-color" as string]: theme.accent }}
          >
            {years.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {error ? (
            <p
              role="alert"
              className="rounded-2xl px-4 py-3 text-sm font-bold"
              style={{ backgroundColor: theme.chip }}
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-extrabold text-[#111111]"
            style={{ backgroundColor: theme.accent }}
          >
            Start my recap
            <ArrowRight size={18} aria-hidden />
          </button>
        </form>
      </div>

      <footer
        className="relative z-10 flex items-center justify-between text-xs font-bold"
        style={{ opacity: 0.7 }}
      >
        <span>Made with Netlify</span>
        <span>AI writes the story, never the numbers</span>
      </footer>
    </main>
  );
}
