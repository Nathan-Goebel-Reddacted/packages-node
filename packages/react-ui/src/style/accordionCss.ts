// Accordion on native <details> / <summary>: `rui-accordion` on the container,
// `data-variant="separated|joined"` (default joined), `data-chevron="start|end|none"` (default end).
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const border = "1px solid var(--rui-accordion-border, var(--color-border))"
const bg = "var(--rui-accordion-bg, var(--color-surface))"
const padding = "var(--rui-accordion-padding, 0.875rem 1rem)"
const chevron = `
  content: "";
  flex-shrink: 0;
  width: 0.45em;
  height: 0.45em;
  border-right: 2px solid var(--color-text-muted);
  border-bottom: 2px solid var(--color-text-muted);
  transform: translateY(-25%) rotate(45deg);
  transition: transform 150ms ease-out;
`
const chevronOpen = "transform: translateY(25%) rotate(-135deg);"

export const accordionCss = `
:where(.rui-accordion:not([data-variant="separated"])) {
  border: ${border};
  border-radius: 12px;
  background-color: ${bg};
  overflow: hidden;
}
:where(.rui-accordion:not([data-variant="separated"])) > :where(details + details) {
  border-top: ${border};
}
:where(.rui-accordion[data-variant="separated"]) {
  display: flex;
  flex-direction: column;
  gap: var(--rui-accordion-gap, 0.5rem);
}
:where(.rui-accordion[data-variant="separated"]) > :where(details) {
  border: ${border};
  border-radius: 12px;
  background-color: ${bg};
  overflow: hidden;
}

:where(.rui-accordion) :where(summary) {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: ${padding};
  color: var(--color-text);
  font-weight: 500;
  list-style: none;
  cursor: pointer;
}
:where(.rui-accordion) :where(summary)::-webkit-details-marker {
  display: none;
}
:where(.rui-accordion) :where(summary:hover) {
  background-color: color-mix(in srgb, var(--color-text) 4%, transparent);
}
:where(.rui-accordion) :where(summary:focus-visible) {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}
:where(.rui-accordion) :where(details) > :where(:not(summary)) {
  padding: ${padding};
  color: var(--color-text);
}

:where(.rui-accordion:not([data-chevron="start"], [data-chevron="none"])) :where(summary)::after {
  ${chevron}
  margin-left: auto;
}
:where(.rui-accordion:not([data-chevron="start"], [data-chevron="none"])) :where(details[open] > summary)::after {
  ${chevronOpen}
}
:where(.rui-accordion[data-chevron="start"]) :where(summary)::before {
  ${chevron}
}
:where(.rui-accordion[data-chevron="start"]) :where(details[open] > summary)::before {
  ${chevronOpen}
}

/* Progressive enhancement: animated where the browser can transition to height: auto. */
@supports (interpolate-size: allow-keywords) {
  :where(.rui-accordion) {
    interpolate-size: allow-keywords;
  }
  :where(.rui-accordion details)::details-content {
    height: 0;
    overflow: hidden;
    transition: height 200ms ease-out, content-visibility 200ms allow-discrete;
  }
  :where(.rui-accordion details[open])::details-content {
    height: auto;
  }
}
@media (prefers-reduced-motion: reduce) {
  :where(.rui-accordion) :where(summary)::before,
  :where(.rui-accordion) :where(summary)::after,
  :where(.rui-accordion details)::details-content {
    transition: none;
  }
}
`
