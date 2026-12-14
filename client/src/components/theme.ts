import { themeFor, type SlideTheme } from "../lib/contrast";

export type { SlideTheme };

export const GROUNDS = [
  "#ff2d6f",
  "#1e1b4b",
  "#0f766e",
  "#7c4dff",
  "#a3e635",
  "#fb923c",
  "#ec4899",
  "#065f46",
  "#38bdf8",
];

export function themeAt(index: number): SlideTheme {
  return themeFor(GROUNDS[index % GROUNDS.length]);
}

export const HOME_THEME = themeFor("#1e1b4b");
export const ERROR_THEME = themeFor("#ff2d6f");
