interface RadiatingBadgeProps {
  size?: number;
  ticks?: number;
  label: string;
  sublabel?: string;
  accent?: string;
}

export default function RadiatingBadge({
  size = 220,
  ticks = 48,
  label,
  sublabel,
  accent = "#ffe066",
}: RadiatingBadgeProps) {
  const center = size / 2;
  const innerRadius = size * 0.32;
  const outerRadius = size * 0.46;
  const tickElements = Array.from({ length: ticks }, (_, index) => {
    const angle = (index / ticks) * Math.PI * 2;
    const isMajor = index % 4 === 0;
    const r1 = innerRadius;
    const r2 = isMajor ? outerRadius : outerRadius - size * 0.035;
    const x1 = center + Math.cos(angle) * r1;
    const y1 = center + Math.sin(angle) * r1;
    const x2 = center + Math.cos(angle) * r2;
    const y2 = center + Math.sin(angle) * r2;
    return (
      <line
        key={index}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={accent}
        strokeWidth={isMajor ? 3 : 1.5}
        strokeLinecap="round"
        opacity={isMajor ? 0.95 : 0.55}
      />
    );
  });

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className="ghw-spin-slow"
        role="img"
        aria-label={`${label} badge`}
      >
        <circle cx={center} cy={center} r={innerRadius - 6} fill="rgba(255,255,255,0.08)" />
        <circle
          cx={center}
          cy={center}
          r={innerRadius - 6}
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth={1}
        />
        {tickElements}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-black [line-height:1]" style={{ color: accent }}>
          {label}
        </span>
        {sublabel ? (
          <span className="mt-1 max-w-[60%] text-[11px] font-bold uppercase text-white/80">
            {sublabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
