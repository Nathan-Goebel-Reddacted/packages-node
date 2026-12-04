// Card surface, usable as a bare class (`rui-card`) or through the Card component.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
export const cardCss = `
:where(.rui-card) {
  display: block;
  box-sizing: border-box;
  padding: var(--rui-card-padding, 1.25rem);
  border: 1px solid var(--rui-card-border, var(--color-border));
  border-radius: var(--rui-card-radius, 12px);
  background-color: var(--rui-card-bg, var(--color-surface));
  box-shadow: var(--rui-card-shadow, none);
  color: var(--color-text);
}
/* Custom properties inherit: a nested card must not take its parent's settings. */
:where(.rui-card) > * {
  --rui-card-bg: initial;
  --rui-card-border: initial;
  --rui-card-shadow: initial;
  --rui-card-padding: initial;
  --rui-card-radius: initial;
  --rui-card-accent: initial;
}
:where(button.rui-card) {
  font: inherit;
  text-align: left;
}
:where(a.rui-card) {
  color: inherit;
  text-decoration: none;
}
:where(a.rui-card, button.rui-card, .rui-card[data-interactive]) {
  cursor: pointer;
  transition: border-color 120ms, box-shadow 120ms;
}
:where(a.rui-card, button.rui-card, .rui-card[data-interactive]):where(:hover) {
  border-color: color-mix(in srgb, var(--rui-card-border, var(--color-border)) 70%, var(--color-text));
  box-shadow: 0 4px 12px color-mix(in srgb, var(--color-text) 10%, transparent);
}
:where(a.rui-card, button.rui-card, .rui-card[data-interactive]):where(:focus-visible) {
  outline: 2px solid var(--rui-card-accent, var(--color-primary));
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  :where(.rui-card) {
    transition: none;
  }
}
`
