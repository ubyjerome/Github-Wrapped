import type { ReactNode } from "react";

export type Slide =
  | { kind: "intro"; key: "intro"; headline: string; badgeLabel: string }
  | { kind: "stats"; key: "stats"; eyebrow: string }
  | { kind: "month"; key: "month"; eyebrow: string }
  | { kind: "streak"; key: "streak"; eyebrow: string }
  | { kind: "languages"; key: "languages"; eyebrow: string }
  | { kind: "repos"; key: "repos"; eyebrow: string }
  | { kind: "personality"; key: "personality"; eyebrow: string }
  | { kind: "story"; key: "story"; eyebrow: string; rendered: ReactNode }
  | { kind: "share"; key: "share" };

export type SlideKey = Slide["key"];
