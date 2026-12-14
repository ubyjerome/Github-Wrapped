import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Recap } from "../../../shared/recap";
import SolidBackground from "./SolidBackground";
import CardFrame from "./CardFrame";
import SlideShell from "./slides/SlideShell";
import RadiatingBadge from "./RadiatingBadge";
import { themeAt } from "./theme";
import { StatsSlide, MonthSlide, StreakSlide } from "./slides/StatSlides";
import { LanguagesSlide, ReposSlide } from "./slides/ListSlides";
import { PersonalitySlide, ShareSlide, StorySlide } from "./slides/PersonaSlides";

interface Card {
  key: string;
  label: string;
  render: () => ReactElement;
}

export default function RecapDeck({ recap }: { recap: Recap }) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const theme = themeAt(index);

  const cards: Card[] = [
    {
      key: "intro",
      label: "Intro",
      render: () => (
        <SlideShell align="center">
          <RadiatingBadge
            size={210}
            ticks={44}
            label={String(recap.year).slice(2)}
            sublabel={`${recap.username}'s year`}
            accent={theme.accent}
          />
          <h1 className="mt-7 max-w-[19rem] font-[family-name:var(--font-display)] text-[38px] [line-height:1]">
            Your GitHub, Wrapped.
          </h1>
          <p className="mt-3 text-base font-bold" style={{ opacity: 0.85 }}>
            No judgment. Just receipts.
          </p>
        </SlideShell>
      ),
    },
    {
      key: "stats",
      label: "Year at a glance",
      render: () => (
        <SlideShell kicker="Year at a glance">
          <StatsSlide stats={recap.stats} accent={theme.accent} />
        </SlideShell>
      ),
    },
    {
      key: "month",
      label: "Busiest month",
      render: () => (
        <SlideShell kicker="Busiest month">
          <MonthSlide stats={recap.stats} accent={theme.accent} />
        </SlideShell>
      ),
    },
    {
      key: "streak",
      label: "Coding highs",
      render: () => (
        <SlideShell kicker="Coding highs">
          <StreakSlide stats={recap.stats} accent={theme.accent} />
        </SlideShell>
      ),
    },
    {
      key: "languages",
      label: "Top languages",
      render: () => (
        <SlideShell kicker="Top languages">
          <LanguagesSlide stats={recap.stats} accent={theme.accent} />
        </SlideShell>
      ),
    },
    {
      key: "repos",
      label: "Top repos",
      render: () => (
        <SlideShell kicker="Top repos">
          <ReposSlide stats={recap.stats} accent={theme.accent} />
        </SlideShell>
      ),
    },
    {
      key: "personality",
      label: "Personality",
      render: () => (
        <SlideShell kicker="Personality">
          <PersonalitySlide
            personaName={recap.persona.personaName}
            reasons={recap.persona.personaReasons}
            ink={theme.ink}
          />
        </SlideShell>
      ),
    },
    {
      key: "story",
      label: "The story",
      render: () => (
        <SlideShell kicker="The story">
          <StorySlide story={recap.persona.story} />
        </SlideShell>
      ),
    },
    {
      key: "share",
      label: "Share",
      render: () => (
        <SlideShell kicker="Share">
          <ShareSlide slug={recap.slug} />
        </SlideShell>
      ),
    },
  ];

  const total = cards.length;
  const current = cards[index];

  const go = useCallback(
    (next: number) => {
      setIndex(Math.max(0, Math.min(total - 1, next)));
    },
    [total],
  );

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(index + 1);
      if (event.key === "ArrowLeft") go(index - 1);
      if (event.key === "Escape") navigate("/");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [go, index, navigate]);

  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (!touchStart.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? index + 1 : index - 1);
    }
  };

  const onTap = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest("button, a")) return;
    go(index + 1);
  };

  const arrowStyle = { backgroundColor: theme.chip, color: theme.ink };

  return (
    <div
      className="relative flex min-h-dvh w-full items-center justify-center py-0 sm:py-10"
      style={{ backgroundColor: "#0b0b12" }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="absolute inset-0 hidden sm:block" aria-hidden>
        <SolidBackground theme={theme} />
      </div>
      <div
        className="relative flex h-dvh w-full overflow-hidden sm:h-[844px] sm:max-h-[calc(100vh-5rem)] sm:w-[390px] sm:rounded-[2.25rem] sm:ring-1 sm:ring-white/15"
        style={{ backgroundColor: theme.ground }}
        onClick={onTap}
        role="group"
        aria-roledescription="carousel"
        aria-label="GitHub Wrapped recap"
      >
        <SolidBackground theme={theme} />
        <div key={current.key} className="ghw-fade absolute inset-0">
          <CardFrame
            theme={theme}
            index={index}
            total={total}
            labels={cards.map((card) => card.label)}
            period="Past 12 months"
            onClose={() => navigate("/")}
            onBack={() => go(index - 1)}
          >
            {current.render()}
          </CardFrame>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-28 z-20 flex justify-between px-3">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full disabled:opacity-0"
            style={arrowStyle}
            aria-label="Previous card"
          >
            <ArrowLeft size={20} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === total - 1}
            className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full disabled:opacity-0"
            style={arrowStyle}
            aria-label="Next card"
          >
            <ArrowRight size={20} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
