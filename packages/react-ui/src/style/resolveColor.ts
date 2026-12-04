/** `"--x"` → `"var(--x)"` (theme variable); anything else is kept as a raw CSS color. */
export function resolveColor(color: string): string {
  return color.startsWith("--") ? `var(${color})` : color
}

/**
 * Text color on a solid `color` background: `"--color-x"` reads `--color-on-x`,
 * falling back to `--color-bg` (also used for raw colors).
 */
export function resolveOnColor(color: string): string {
  return color.startsWith("--color-")
    ? `var(${color.replace(/^--color-/, "--color-on-")}, var(--color-bg))`
    : "var(--color-bg)"
}
