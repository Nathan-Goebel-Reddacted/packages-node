// DropdownMenu card and items.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const accent = "var(--rui-menu-accent, var(--color-primary))"

export const menuCss = `
:where(.rui-menu) {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  min-width: 8rem;
  padding: 0.25rem;
  border: 1px solid var(--rui-menu-border, var(--color-border));
  border-radius: 8px;
  background-color: var(--rui-menu-bg, var(--color-surface));
  box-shadow: var(--rui-menu-shadow, 0 4px 16px color-mix(in srgb, var(--color-text) 15%, transparent));
  color: var(--color-text);
  font-size: 0.875rem;
  outline: none;
  animation: rui-menu-in 120ms ease-out;
}
/* Not positioned yet: invisible but focusable, so the first item can take the focus. */
:where(.rui-menu:not([data-placement])) {
  opacity: 0;
  animation: none;
}
:where(.rui-menu-item) {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.625rem;
  border-radius: 4px;
  color: inherit;
  text-decoration: none;
  cursor: pointer;
  outline: none;
  user-select: none;
}
:where(.rui-menu-item:not([aria-disabled="true"]):hover, .rui-menu-item:not([aria-disabled="true"]):focus) {
  background-color: color-mix(in srgb, ${accent} 12%, transparent);
}
:where(.rui-menu-item[aria-disabled="true"]) {
  opacity: 0.4;
  cursor: not-allowed;
}
:where(.rui-menu-indicator) {
  display: inline-flex;
  justify-content: center;
  width: 1em;
  color: ${accent};
}
:where(.rui-menu-label) {
  padding: 0.375rem 0.625rem 0.25rem;
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 600;
}
:where(.rui-menu-separator) {
  height: 1px;
  margin: 0.25rem 0;
  background-color: var(--color-border);
}
@media (prefers-reduced-motion: reduce) {
  :where(.rui-menu) {
    animation: none;
  }
}
@keyframes rui-menu-in {
  from { opacity: 0; transform: translateY(-2px); }
}
`
