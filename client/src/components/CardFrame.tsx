import type { ReactNode } from "react";
import { ChevronLeft, X } from "lucide-react";
import BrandMark from "./BrandMark";
import type { SlideTheme } from "./theme";

interface CardFrameProps {
  theme: SlideTheme;
  index: number;
  total: number;
  labels: string[];
  period: string;
  onClose: () => void;
  onBack: () => void;
  children: ReactNode;
}

export default function CardFrame({
  theme,
  index,
  total,
  labels,
  period,
  onClose,
  onBack,
  children,
}: CardFrameProps) {
  const isLast = index === total - 1;

  return (
    <div className="relative flex h-full w-full flex-col" style={{ color: theme.ink }}>
      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))]">
        <button
          type="button"
          onClick={index === 0 ? onClose : onBack}
          className="flex h-12 w-12 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.chip, color: theme.ink }}
          aria-label={index === 0 ? "Close recap" : "Previous card"}
        >
          {index === 0 ? <X size={20} aria-hidden /> : <ChevronLeft size={20} aria-hidden />}
        </button>
        <div className="flex items-center gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-extrabold"
            style={{ backgroundColor: theme.chip }}
          >
            {period}
          </span>
        </div>
      </header>

      <div className="min-h-0 flex-1">{children}</div>

      <footer className="flex flex-col gap-3 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-center gap-1.5" aria-label={`Card ${index + 1} of ${total}`}>
          {labels.map((label, dotIndex) => (
            <span
              key={label + dotIndex}
              className="h-1.5 rounded-full"
              style={{
                width: dotIndex === index ? 20 : 6,
                backgroundColor: dotIndex === index ? theme.ink : theme.border,
              }}
            />
          ))}
        </div>
        <div className="flex items-center justify-between">
          <span className="w-16" aria-hidden />
          <BrandMark color={theme.ink} compact />
          <span
            className="flex w-16 items-center justify-end gap-1 text-xs font-extrabold"
            style={{ color: theme.ink }}
          >
            {isLast ? "" : "Swipe"}
            {isLast ? null : <span aria-hidden>→</span>}
          </span>
        </div>
      </footer>
    </div>
  );
}
