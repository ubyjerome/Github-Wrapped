import type { SlideTheme } from "./theme";

interface SolidBackgroundProps {
  theme: SlideTheme;
}

export default function SolidBackground({ theme }: SolidBackgroundProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ backgroundColor: theme.ground }}
      aria-hidden
    >
      <div
        className="absolute -right-24 -top-24 h-64 w-64 rounded-full"
        style={{ backgroundColor: theme.shape }}
      />
      <div
        className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border-[18px]"
        style={{ borderColor: theme.shape }}
      />
    </div>
  );
}
