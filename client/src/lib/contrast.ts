export interface SlideTheme {
  ground: string;
  ink: string;
  accent: string;
  shape: string;
  chip: string;
  border: string;
}

const INK_CANDIDATES = ["#ffffff", "#111111"];
const ACCENT_CANDIDATES = ["#ffe066", "#7cf5ff", "#ff2d55", "#ffffff", "#111111"];
const MIN_TEXT_CONTRAST = 4.5;

function channelToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function toRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = toRgb(hex);
  return (
    0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b)
  );
}

export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function pickInk(ground: string): string {
  return INK_CANDIDATES.reduce((best, candidate) =>
    contrastRatio(ground, candidate) > contrastRatio(ground, best) ? candidate : best,
  );
}

export function pickAccent(ground: string): string {
  const ink = pickInk(ground);
  const passing = ACCENT_CANDIDATES.find(
    (candidate) => contrastRatio(ground, candidate) >= MIN_TEXT_CONTRAST,
  );
  return passing ?? ink;
}

export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function themeFor(ground: string): SlideTheme {
  const ink = pickInk(ground);
  return {
    ground,
    ink,
    accent: pickAccent(ground),
    shape: withAlpha(ink, 0.1),
    chip: withAlpha(ink, 0.14),
    border: withAlpha(ink, 0.35),
  };
}
