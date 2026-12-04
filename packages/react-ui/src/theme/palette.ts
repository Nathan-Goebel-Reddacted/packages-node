import type { ThemeColors } from "./types.js"

// Base vocabulary: every variable the components in this package read, plus the
// hover shade a consumer is expected to theme. A project with its own vocabulary
// extends this and passes the result to ThemeProvider as basePalette.
export const defaultPalette: ThemeColors = {
  "--color-bg": "#ffffff",
  "--color-surface": "#f8fafc",
  "--color-border": "#e2e8f0",
  "--color-text": "#1a1a1a",
  "--color-text-muted": "#64748b",
  "--color-primary": "#6366f1",
  "--color-primary-hover": "#4f46e5",
  "--color-on-primary": "#ffffff",
}
