import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Recap } from "../../../shared/recap";
import { getRecap, ApiError } from "../lib/api";
import RecapDeck from "../components/RecapDeck";
import SolidBackground from "../components/SolidBackground";
import { ERROR_THEME } from "../components/theme";

type State =
  | { status: "loading" }
  | { status: "ready"; recap: Recap }
  | { status: "error"; message: string };

export default function RecapPage() {
  const { slug } = useParams();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    if (!slug) {
      setState({ status: "error", message: "Missing recap id." });
      return;
    }
    getRecap(slug)
      .then((recap) => {
        if (!cancelled) setState({ status: "ready", recap });
      })
      .catch((error) => {
        if (cancelled) return;
        const message =
          error instanceof ApiError && error.code === "NOT_FOUND"
            ? "That recap does not exist or has been removed."
            : "We could not load this recap. Try again in a moment.";
        setState({ status: "error", message });
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state.status === "ready") {
    return <RecapDeck recap={state.recap} />;
  }

  return (
    <main
      className="relative flex min-h-dvh items-center justify-center overflow-hidden px-6 text-center"
      style={{ color: ERROR_THEME.ink }}
    >
      <SolidBackground theme={ERROR_THEME} />
      <div className="relative z-10 max-w-sm">
        {state.status === "loading" ? (
          <>
            <div
              className="mx-auto h-12 w-12 animate-spin rounded-full border-4"
              style={{
                borderColor: ERROR_THEME.border,
                borderTopColor: ERROR_THEME.accent,
              }}
            />
            <p className="mt-4 text-base font-bold">Opening your recap...</p>
          </>
        ) : (
          <>
            <h1 className="font-[family-name:var(--font-display)] text-4xl [line-height:1.05]">
              Recap not found
            </h1>
            <p className="mt-3 text-base font-bold" style={{ opacity: 0.9 }}>
              {state.message}
            </p>
            <Link
              to="/"
              className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full px-7 py-3 text-base font-extrabold"
              style={{ backgroundColor: ERROR_THEME.accent, color: "#111111" }}
            >
              Make yours
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
