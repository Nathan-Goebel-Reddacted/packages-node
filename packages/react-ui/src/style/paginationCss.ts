// Pagination: `rui-pagination` on a <nav> holding a list of `button` / `a` items;
// the current page has `aria-current="page"`.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const accent = "var(--rui-pagination-accent, var(--color-primary))"
const size = "var(--rui-pagination-size, 2rem)"
const item = ":where(.rui-pagination) :where(button, a)"

export const paginationCss = `
:where(.rui-pagination) :where(ul, ol) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
${item} {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: ${size};
  height: ${size};
  padding: 0 0.5rem;
  border: 1px solid transparent;
  border-radius: 6px;
  background-color: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: 0.875rem;
  text-decoration: none;
  cursor: pointer;
}
${item}:where(:hover:not(:disabled, [aria-disabled="true"], [aria-current="page"])) {
  background-color: color-mix(in srgb, var(--color-text) 8%, transparent);
}
${item}:where(:focus-visible) {
  outline: 2px solid ${accent};
  outline-offset: 2px;
}
${item}:where([aria-current="page"]) {
  border-color: ${accent};
  background-color: ${accent};
  color: var(--rui-pagination-on, var(--color-bg));
}
${item}:where(:disabled, [aria-disabled="true"]) {
  opacity: 0.4;
  cursor: not-allowed;
}
:where(.rui-pagination-ellipsis) {
  display: inline-flex;
  justify-content: center;
  min-width: ${size};
  color: var(--color-text-muted);
}
`
