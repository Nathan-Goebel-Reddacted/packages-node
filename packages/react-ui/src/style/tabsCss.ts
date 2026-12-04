// Tabs look, usable as a bare class (`rui-tabs` on the tab list, the project owning state
// and panels) or through the Tabs component. Tabs are the direct `a` / `button` /
// `[role=tab]` children; the active one has `aria-selected="true"` or `aria-current="page"`.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const tab = `:where(a, button, [role="tab"])`
const active = `:where([aria-selected="true"], [aria-current="page"])`
const underline = `:where(.rui-tabs:not([data-variant="pill"]):not([aria-orientation="vertical"]))`
const underlineVertical = `:where(.rui-tabs[aria-orientation="vertical"]:not([data-variant="pill"]))`

export const tabsCss = `
:where(.rui-tabs) {
  display: flex;
  gap: 0.25rem;
}
:where(.rui-tabs[aria-orientation="vertical"]) {
  flex-direction: column;
  align-items: stretch;
}
:where(.rui-tabs) > ${tab} {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.875rem;
  border: none;
  border-radius: 6px;
  background-color: transparent;
  color: var(--color-text-muted);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}
:where(.rui-tabs) > ${tab}:where(:hover) {
  color: var(--color-text);
}
:where(.rui-tabs) > ${tab}:where(:focus-visible) {
  outline: 2px solid var(--rui-tabs-color, var(--color-primary));
  outline-offset: -2px;
}
:where(.rui-tabs) > ${tab}:where(:disabled, [aria-disabled="true"]) {
  opacity: 0.4;
  cursor: not-allowed;
}

${underline} {
  border-bottom: 1px solid var(--color-border);
}
${underline} > ${tab} {
  margin-bottom: -1px;
  border-bottom: 2px solid transparent;
  border-radius: 6px 6px 0 0;
}
${underlineVertical} {
  border-right: 1px solid var(--color-border);
}
${underlineVertical} > ${tab} {
  margin-right: -1px;
  border-right: 2px solid transparent;
  border-radius: 6px 0 0 6px;
}
:where(.rui-tabs:not([data-variant="pill"])) > ${active} {
  border-color: var(--rui-tabs-color, var(--color-primary));
  color: var(--color-text);
}

:where(.rui-tabs[data-variant="pill"]) > ${active} {
  background-color: color-mix(in srgb, var(--rui-tabs-color, var(--color-primary)) 12%, transparent);
  color: var(--rui-tabs-color, var(--color-primary));
}
`
