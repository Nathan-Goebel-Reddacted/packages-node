// Themed native table: `rui-table` on a <table>, inside an optional `rui-table-wrap`
// (horizontal scroll, and the scroll container a sticky header needs).
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const accent = "var(--rui-table-accent, var(--color-primary))"
const border = "1px solid var(--rui-table-border, var(--color-border))"
const cell = ":where(.rui-table) :where(th, td)"

export const tableCss = `
:where(.rui-table-wrap) {
  overflow: auto;
}
:where(.rui-table) {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  color: var(--color-text);
  font-size: 0.875rem;
}
${cell} {
  padding: var(--rui-table-cell-padding, 0.625rem 0.875rem);
  text-align: left;
  vertical-align: middle;
}
:where(.rui-table) :where(th) {
  background-color: var(--rui-table-header-bg, var(--color-surface));
  color: var(--color-text-muted);
  font-weight: 600;
  white-space: nowrap;
}

:where(.rui-table:not([data-borders="none"])) :where(th, td) {
  border-bottom: ${border};
}
:where(.rui-table:not([data-borders="none"])) :where(tbody tr:last-child) > :where(td, th) {
  border-bottom: none;
}
:where(.rui-table[data-borders="grid"]) {
  border: ${border};
}
:where(.rui-table[data-borders="grid"]) :where(th, td) + :where(th, td) {
  border-left: ${border};
}

:where(.rui-table[data-sticky-header]) :where(thead th) {
  position: sticky;
  top: 0;
  z-index: 1;
}

:where(.rui-table[data-hover]) :where(tbody tr:hover) > :where(td, th) {
  background-color: color-mix(in srgb, ${accent} 6%, transparent);
}
:where(.rui-table) :where(tbody tr[aria-selected]) {
  cursor: pointer;
}
:where(.rui-table) :where(tr[aria-selected="true"]) > :where(td, th) {
  background-color: color-mix(in srgb, ${accent} 12%, transparent);
}
:where(.rui-table) :where(tbody tr:focus-visible) {
  outline: 2px solid ${accent};
  outline-offset: -2px;
}

:where(.rui-table) :where(th[aria-sort="ascending"], th[aria-sort="descending"]) {
  color: var(--color-text);
}
:where(.rui-table) :where(th[aria-sort="ascending"])::after {
  content: " ↑";
}
:where(.rui-table) :where(th[aria-sort="descending"])::after {
  content: " ↓";
}
:where(.rui-table-sort) {
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: inherit;
  cursor: pointer;
}
:where(.rui-table-sort:focus-visible) {
  outline: 2px solid ${accent};
  outline-offset: 2px;
  border-radius: 2px;
}
:where(.rui-table-empty) {
  padding: 2rem 1rem;
  color: var(--color-text-muted);
  text-align: center;
}
`
