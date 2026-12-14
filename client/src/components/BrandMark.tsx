interface BrandMarkProps {
  color?: string;
  compact?: boolean;
}

export default function BrandMark({ color = "#ffffff", compact = false }: BrandMarkProps) {
  return (
    <span
      className="inline-flex items-center gap-2 font-extrabold"
      style={{ color, fontSize: compact ? 12 : 14 }}
    >
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden>
        <circle cx="10" cy="10" r="9" fill="none" stroke={color} strokeWidth="2" />
        <path
          d="M6 10.5 9 13.5 14.5 7"
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      GitHub Wrapped
    </span>
  );
}
