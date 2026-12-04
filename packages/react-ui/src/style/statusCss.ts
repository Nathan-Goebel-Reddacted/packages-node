// Status block (loading, empty, error…): `rui-status` with optional `rui-status-icon`,
// `rui-status-title`, `rui-status-description` and `rui-status-action` children.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
export const statusCss = `
:where(.rui-status) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--rui-status-gap, 0.75rem);
  padding: var(--rui-status-padding, 2rem);
  text-align: center;
}
:where(.rui-status-icon) {
  display: flex;
  color: var(--color-text-muted);
  font-size: var(--rui-status-icon-size, 2rem);
}
:where(.rui-status-title) {
  margin: 0;
  color: var(--color-text);
  font-size: 0.9375rem;
  font-weight: 600;
}
:where(.rui-status-description) {
  margin: 0;
  max-width: 40ch;
  color: var(--color-text-muted);
  font-size: 0.875rem;
}
:where(.rui-status-action) {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
}
`
