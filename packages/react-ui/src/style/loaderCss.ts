// Loading indicators, usable as bare classes (`rui-spinner`, `rui-skeleton`) or through
// the Spinner / Skeleton components. Injected by ThemeProvider and by the components.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
export const loaderCss = `
:where(.rui-spinner) {
  display: inline-block;
  box-sizing: border-box;
  flex-shrink: 0;
  width: var(--rui-spinner-size, 1em);
  height: var(--rui-spinner-size, 1em);
  border: var(--rui-spinner-thickness, 0.15em) solid var(--rui-spinner-color, currentColor);
  border-top-color: transparent;
  border-radius: 50%;
  vertical-align: middle;
  animation: rui-spin 0.8s linear infinite;
}
:where(.rui-skeleton) {
  display: block;
  border-radius: 4px;
  background-color: var(--rui-skeleton-color, var(--color-border));
  animation: rui-pulse 1.5s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  /* The spinner is the only loading signal: slowed down, not stopped. */
  :where(.rui-spinner) {
    animation-duration: 2s;
  }
  :where(.rui-skeleton) {
    animation: none;
  }
}
@keyframes rui-spin {
  to { transform: rotate(360deg); }
}
@keyframes rui-pulse {
  50% { opacity: 0.5; }
}
`
