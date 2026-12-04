import type { CSSProperties } from "react"
import { resolveColor, resolveOnColor } from "./resolveColor.js"
import { toLength } from "./toLength.js"

/** CSS variables shared by Badge and Tag. */
export function badgeVars(color: string, size: string | number | undefined): CSSProperties {
  return {
    "--rui-badge-color": resolveColor(color),
    "--rui-badge-on": resolveOnColor(color),
    "--rui-badge-size": toLength(size),
  } as CSSProperties
}

// Badge and Tag labels, usable as bare classes (`rui-badge`, `rui-tag` + `rui-tag-remove`)
// or through the Badge / Tag components. Variant through `data-variant="outline|soft"`.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
// Sizes are in em: padding and radius follow the font size.
export const badgeCss = `
:where(.rui-badge, .rui-tag) {
  display: inline-flex;
  align-items: center;
  gap: 0.35em;
  box-sizing: border-box;
  padding: 0.2em 0.6em;
  border: 1px solid var(--rui-badge-color, var(--color-primary));
  border-radius: 999px;
  background-color: var(--rui-badge-color, var(--color-primary));
  color: var(--rui-badge-on, var(--color-bg));
  font-size: var(--rui-badge-size, 0.75em);
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  vertical-align: middle;
}
:where(.rui-badge[data-variant="outline"], .rui-tag[data-variant="outline"]) {
  background-color: transparent;
  color: var(--rui-badge-color, var(--color-primary));
}
:where(.rui-badge[data-variant="soft"], .rui-tag[data-variant="soft"]) {
  border-color: transparent;
  background-color: color-mix(in srgb, var(--rui-badge-color, var(--color-primary)) 15%, transparent);
  color: var(--rui-badge-color, var(--color-primary));
}
:where(.rui-tag-remove) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.2em;
  height: 1.2em;
  margin-right: -0.3em;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: none;
  color: inherit;
  font: inherit;
  line-height: 1;
  cursor: pointer;
  opacity: 0.75;
}
:where(.rui-tag-remove:hover) {
  opacity: 1;
  background-color: color-mix(in srgb, currentColor 20%, transparent);
}
:where(.rui-tag-remove:focus-visible) {
  opacity: 1;
  outline: 2px solid currentColor;
  outline-offset: 1px;
}
`
