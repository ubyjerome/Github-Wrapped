import type { ReactNode } from "react";

interface SlideShellProps {
  kicker?: string;
  align?: "left" | "center";
  children: ReactNode;
}

export default function SlideShell({ kicker, align = "left", children }: SlideShellProps) {
  return (
    <section
      className={`flex h-full w-full flex-col justify-center px-6 ${align === "center" ? "items-center text-center" : "items-stretch text-left"}`}
    >
      {kicker ? (
        <p className="ghw-fade text-sm font-extrabold" style={{ opacity: 0.8 }}>
          {kicker}
        </p>
      ) : null}
      <div className="ghw-rise mt-3 flex flex-col">{children}</div>
    </section>
  );
}

export function BigNumber({
  value,
  label,
  size = 88,
}: {
  value: string | number;
  label: string;
  size?: number;
}) {
  return (
    <div className="flex flex-col">
      <span
        className="font-[family-name:var(--font-display)] [line-height:0.95]"
        style={{ fontSize: size }}
      >
        {value}
      </span>
      <span className="mt-2 text-sm font-bold" style={{ opacity: 0.85 }}>
        {label}
      </span>
    </div>
  );
}
