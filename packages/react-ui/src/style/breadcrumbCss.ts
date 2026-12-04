// Breadcrumb, class only: `<nav class="rui-breadcrumb" aria-label="…"><ol><li>…</li></ol></nav>`,
// the last item with `aria-current="page"`. `data-collapse` on the <ol> keeps the first and
// the last two items, replacing the others with "…" (hidden items are not reachable).
// `--rui-breadcrumb-separator` is a CSS string, e.g. `"›"`.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const separator = `var(--rui-breadcrumb-separator, "/")`

export const breadcrumbCss = `
:where(.rui-breadcrumb) :where(ol) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--rui-breadcrumb-gap, 0.5rem);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.875rem;
}
:where(.rui-breadcrumb) :where(li) {
  display: inline-flex;
  align-items: center;
  gap: var(--rui-breadcrumb-gap, 0.5rem);
  color: var(--color-text-muted);
}
:where(.rui-breadcrumb) :where(li + li)::before {
  content: ${separator};
  color: var(--color-text-muted);
}
:where(.rui-breadcrumb) :where(a) {
  color: var(--color-text-muted);
  text-decoration: none;
}
:where(.rui-breadcrumb) :where(a:hover) {
  color: var(--color-text);
}
:where(.rui-breadcrumb) :where(a:focus-visible) {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 2px;
}
:where(.rui-breadcrumb) :where([aria-current="page"]) {
  color: var(--color-text);
  text-decoration: none;
}
:where(.rui-breadcrumb) :where(ol[data-collapse] > li:not(:first-child, :nth-last-child(-n + 2))) {
  display: none;
}
/* Items were hidden (4 or more): mark the gap after the first one. */
:where(.rui-breadcrumb) :where(ol[data-collapse] > li:first-child:not(:nth-last-child(-n + 3)))::after {
  content: ${separator} " …";
  color: var(--color-text-muted);
}
`
