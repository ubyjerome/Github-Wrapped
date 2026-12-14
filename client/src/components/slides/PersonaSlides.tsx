import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, Share2 } from "lucide-react";
import { usePrefersReducedMotion } from "../../lib/hooks";

function Tick({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <rect x="0.75" y="0.75" width="16.5" height="16.5" fill="none" stroke={color} strokeWidth="1.5" />
      <path d="M4.5 9.5 7.5 12.5 13.5 5.5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PersonalitySlide({
  personaName,
  reasons,
  ink,
}: {
  personaName: string;
  reasons: string[];
  ink: string;
}) {
  return (
    <>
      <span className="text-lg font-extrabold" style={{ opacity: 0.85 }}>
        Your persona
      </span>
      <div className="relative mt-3 rounded-2xl bg-white px-5 py-4 text-[#111111]">
        <span
          className="font-[family-name:var(--font-display)] text-3xl [line-height:1.1]"
        >
          {personaName}
        </span>
        <svg
          className="absolute -bottom-3 left-8"
          width="22"
          height="14"
          viewBox="0 0 22 14"
          aria-hidden
        >
          <path d="M0 0h22L11 14z" fill="#ffffff" />
        </svg>
      </div>
      <ul className="mt-7 flex flex-col gap-3">
        {reasons.map((reason, index) => (
          <li key={index} className="flex items-start gap-3 text-base font-bold">
            <span className="mt-0.5 shrink-0">
              <Tick color={ink} />
            </span>
            {reason}
          </li>
        ))}
      </ul>
    </>
  );
}

export function StorySlide({ story }: { story: string }) {
  const reduce = usePrefersReducedMotion();
  const [shown, setShown] = useState(reduce ? story.length : 0);

  useEffect(() => {
    if (reduce) {
      setShown(story.length);
      return;
    }
    let index = 0;
    const timer = setInterval(() => {
      index += 1;
      setShown(index);
      if (index >= story.length) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [story, reduce]);

  return (
    <>
      <span className="text-lg font-extrabold" style={{ opacity: 0.85 }}>
        The story
      </span>
      <p
        className={`mt-3 text-lg font-bold [line-height:1.65] ${shown < story.length ? "ghw-caret" : ""}`}
      >
        {story.slice(0, shown)}
      </p>
    </>
  );
}

export function ShareSlide({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/r/${slug}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "My GitHub Wrapped", url: shareUrl });
        return;
      } catch {
        // cancelled or unsupported; fall back to copying
      }
    }
    await copy();
  };

  return (
    <>
      <span
        className="font-[family-name:var(--font-display)] [line-height:0.95]"
        style={{ fontSize: 52 }}
      >
        That is a wrap.
      </span>
      <p className="mt-3 text-base font-bold" style={{ opacity: 0.85 }}>
        Send it to someone who writes more commits than you, or start another year.
      </p>
      <div className="mt-8 flex w-full flex-col gap-3">
        <button
          type="button"
          onClick={share}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-base font-extrabold text-white"
        >
          <Share2 size={18} aria-hidden />
          Share my recap
        </button>
        <button
          type="button"
          onClick={copy}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 px-6 py-3 text-base font-extrabold"
          style={{ borderColor: "currentColor" }}
        >
          {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          {copied ? "Link copied" : "Copy link"}
        </button>
        <Link
          to="/"
          className="flex min-h-12 w-full items-center justify-center rounded-full px-6 py-3 text-base font-extrabold underline underline-offset-4"
        >
          Make yours
        </Link>
      </div>
      <p className="mt-5 w-full truncate text-center text-xs font-bold" style={{ opacity: 0.7 }}>
        {shareUrl}
      </p>
    </>
  );
}
