import type { RecapStats } from "../../../../shared/recap";

export function LanguagesSlide({ stats, accent }: { stats: RecapStats; accent: string }) {
  if (stats.topLanguages.length === 0) {
    return (
      <>
        <h2 className="font-[family-name:var(--font-display)] text-4xl">Top languages</h2>
        <p className="mt-4 text-base font-bold" style={{ opacity: 0.85 }}>
          We could not read language data from your public repos this year.
        </p>
      </>
    );
  }

  return (
    <>
      <span className="text-lg font-extrabold" style={{ opacity: 0.85 }}>
        What you spoke most
      </span>
      <ol className="mt-4 flex flex-col gap-5">
        {stats.topLanguages.map((language, index) => (
          <li key={language.name}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-lg font-extrabold">
                {index + 1}. {language.name}
              </span>
              <span
                className="font-[family-name:var(--font-display)] [line-height:1]"
                style={{ fontSize: 36, color: accent }}
              >
                {Math.round(language.share * 100)}%
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full" style={{ backgroundColor: "rgba(0,0,0,0.18)" }}>
              <div
                className="h-full"
                style={{
                  width: `${Math.max(language.share * 100, 4)}%`,
                  backgroundColor: language.color,
                  transition: "width 800ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function ReposSlide({ stats, accent }: { stats: RecapStats; accent: string }) {
  if (stats.topRepos.length === 0) {
    return (
      <>
        <h2 className="font-[family-name:var(--font-display)] text-4xl">Top repos</h2>
        <p className="mt-4 text-base font-bold" style={{ opacity: 0.85 }}>
          No public commit activity in your repositories this year.
        </p>
      </>
    );
  }

  return (
    <>
      <span className="text-lg font-extrabold" style={{ opacity: 0.85 }}>
        Where you shipped
      </span>
      <ol className="mt-4 flex flex-col">
        {stats.topRepos.map((repo, index) => (
          <li
            key={repo.nameWithOwner}
            className="flex items-center justify-between gap-3 border-b py-4 last:border-b-0"
            style={{ borderColor: "rgba(0,0,0,0.18)" }}
          >
            <div className="min-w-0">
              <span className="block text-xs font-extrabold" style={{ opacity: 0.7 }}>
                #{index + 1}
              </span>
              <span className="block truncate text-base font-extrabold">{repo.nameWithOwner}</span>
            </div>
            <span
              className="shrink-0 font-[family-name:var(--font-display)] [line-height:1]"
              style={{ fontSize: 32, color: accent }}
            >
              {repo.commits}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-1 text-sm font-bold" style={{ opacity: 0.7 }}>
        commits per repo
      </p>
    </>
  );
}
