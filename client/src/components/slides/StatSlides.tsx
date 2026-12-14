import type { RecapStats } from "../../../../shared/recap";
import { useCountUp } from "../../lib/hooks";
import { BigNumber } from "./SlideShell";

interface SlideProps {
  stats: RecapStats;
  accent: string;
}

export function StatsSlide({ stats, accent }: SlideProps) {
  const total = useCountUp(stats.totalContributions);
  const days = useCountUp(stats.activeDays, 1000);
  const repos = useCountUp(stats.reposTouched, 900);

  return (
    <>
      <span
        className="font-[family-name:var(--font-display)] [line-height:0.9]"
        style={{ fontSize: 96, color: accent }}
      >
        {total}
      </span>
      <p className="mt-2 text-xl font-extrabold">contributions this year</p>
      <div className="mt-8 flex items-start gap-8 border-t pt-5" style={{ borderColor: "currentColor" }}>
        <BigNumber value={days} label="active days" size={44} />
        <BigNumber value={repos} label="repos touched" size={44} />
      </div>
    </>
  );
}

export function MonthSlide({ stats, accent }: SlideProps) {
  const busiest = stats.busiestMonth;
  const peak = Math.max(1, ...stats.monthlyContributions.map((month) => month.contributions));

  return (
    <>
      <span className="text-lg font-extrabold" style={{ opacity: 0.85 }}>
        Your loudest month
      </span>
      <span
        className="mt-1 font-[family-name:var(--font-display)] [line-height:0.95]"
        style={{ fontSize: 56, color: accent }}
      >
        {busiest ? busiest.label : "Quiet"}
      </span>
      <p className="mt-2 text-base font-bold">
        {busiest
          ? `${busiest.contributions} contributions in one month`
          : "No contributions recorded this year"}
      </p>
      <div className="mt-7 flex h-36 w-full items-end justify-between gap-1">
        {stats.monthlyContributions.map((month) => {
          const height = Math.round((month.contributions / peak) * 100);
          const isPeak = busiest?.month === month.month;
          return (
            <div key={month.month} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex h-28 w-full items-end">
                <div
                  className="w-full"
                  style={{
                    height: `${Math.max(height, 4)}%`,
                    backgroundColor: isPeak ? accent : "currentColor",
                    opacity: isPeak ? 1 : 0.45,
                    transition: "height 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              </div>
              <span className="text-[10px] font-extrabold" style={{ opacity: 0.7 }}>
                {month.label.slice(0, 1)}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function StreakSlide({ stats, accent }: SlideProps) {
  const streak = stats.longestStreak;
  return (
    <>
      <span
        className="font-[family-name:var(--font-display)] [line-height:0.9]"
        style={{ fontSize: 96, color: accent }}
      >
        {streak.days}
      </span>
      <p className="mt-2 text-xl font-extrabold">
        {streak.days > 0 ? "day streak, your longest" : "no streaks this year"}
      </p>
      {stats.busiestDay ? (
        <div className="mt-8 border-t pt-5" style={{ borderColor: "currentColor" }}>
          <p className="text-sm font-bold" style={{ opacity: 0.85 }}>
            Busiest single day
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <span
              className="font-[family-name:var(--font-display)] [line-height:1]"
              style={{ fontSize: 44 }}
            >
              {stats.busiestDay.contributions}
            </span>
            <span className="text-base font-bold">contributions on {stats.busiestDay.date}</span>
          </div>
        </div>
      ) : (
        <p className="mt-8 text-base font-bold" style={{ opacity: 0.85 }}>
          No single busy day to report.
        </p>
      )}
    </>
  );
}
