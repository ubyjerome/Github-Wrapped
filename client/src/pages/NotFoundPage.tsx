import { Link } from "react-router-dom";
import SolidBackground from "../components/SolidBackground";
import { ERROR_THEME } from "../components/theme";

export default function NotFoundPage() {
  const theme = ERROR_THEME;
  return (
    <main
      className="relative flex min-h-dvh items-center justify-center overflow-hidden px-6 text-center"
      style={{ color: theme.ink }}
    >
      <SolidBackground theme={theme} />
      <div className="relative z-10 max-w-sm">
        <h1 className="font-[family-name:var(--font-display)] text-[44px] [line-height:1]">
          Nothing here.
        </h1>
        <p className="mt-3 text-base font-bold" style={{ opacity: 0.9 }}>
          This page does not exist. Head back and wrap your year instead.
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full px-7 py-3 text-base font-extrabold"
          style={{ backgroundColor: theme.accent, color: "#111111" }}
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
