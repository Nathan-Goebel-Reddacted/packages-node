// Tooltip bubble, shared by the Tooltip component and the `data-rui-tooltip` attribute.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
// Above the overlay stack (from 1000) and the toasts (2000): a tooltip can come from a modal.
export const tooltipCss = `
:where(.rui-tooltip) {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 2100;
  box-sizing: border-box;
  width: max-content;
  max-width: var(--rui-tooltip-max-width, 240px);
  padding: 0.375rem 0.625rem;
  border-radius: 6px;
  background-color: var(--rui-tooltip-bg, var(--color-text));
  color: var(--rui-tooltip-color, var(--color-bg));
  font-size: 0.8125rem;
  line-height: 1.4;
  overflow-wrap: break-word;
  pointer-events: none;
  animation: rui-tooltip-in 120ms ease-out;
}
/* Not positioned yet: hidden rather than shown at the corner or at its previous anchor. */
:where(.rui-tooltip:not([data-placement])) {
  visibility: hidden;
  animation: none;
}
:where(.rui-tooltip-arrow) {
  position: absolute;
  width: 8px;
  height: 8px;
  background-color: inherit;
  transform: rotate(45deg);
}
@media (prefers-reduced-motion: reduce) {
  :where(.rui-tooltip) {
    animation: none;
  }
}
@keyframes rui-tooltip-in {
  from { opacity: 0; }
}
`
