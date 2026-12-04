// Themed look for native fields: the project puts `rui-input` on its own elements
// (`rui-input rui-invalid` for the error state). Injected by ThemeProvider.
// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
// Text fields match Button: same vertical padding, font size, line height, border and radius.
export const inputCss = `
:where(.rui-input) {
  --rui-input-accent-color: var(--rui-input-accent, var(--color-primary));
  --rui-input-invalid-color: var(--rui-input-invalid, var(--color-text));
}

:where(.rui-input:not([type="checkbox"], [type="radio"])) {
  box-sizing: border-box;
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background-color: var(--color-bg);
  color: var(--color-text);
  font: inherit;
  font-size: 0.875rem;
  line-height: 1;
  transition: border-color 120ms, box-shadow 120ms;
}
:where(.rui-input:not([type="checkbox"], [type="radio"]))::placeholder {
  color: var(--color-text-muted);
  opacity: 1;
}
:where(.rui-input:not([type="checkbox"], [type="radio"]):hover:not(:disabled)) {
  border-color: color-mix(in srgb, var(--color-border) 70%, var(--color-text));
}
:where(.rui-input:not([type="checkbox"], [type="radio"]):focus-visible) {
  outline: none;
  border-color: var(--rui-input-accent-color);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--rui-input-accent-color) 25%, transparent);
}
:where(.rui-input.rui-invalid:not([type="checkbox"], [type="radio"])) {
  border-color: var(--rui-input-invalid-color);
}
:where(.rui-input.rui-invalid:not([type="checkbox"], [type="radio"]):focus-visible) {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--rui-input-invalid-color) 25%, transparent);
}
:where(textarea.rui-input) {
  min-height: calc(1em + 1rem + 2px);
  line-height: 1.4;
  resize: vertical;
}
:where(select.rui-input) option {
  background-color: var(--color-bg);
  color: var(--color-text);
}
:where(.rui-input:disabled) {
  opacity: 0.4;
  cursor: not-allowed;
}

:where(input.rui-input[type="checkbox"], input.rui-input[type="radio"]) {
  accent-color: var(--rui-input-accent-color);
}

:where(input.rui-input[type="checkbox"][role="switch"]) {
  appearance: none;
  position: relative;
  box-sizing: border-box;
  width: 2.25rem;
  height: 1.25rem;
  margin: 0;
  border: none;
  border-radius: 999px;
  background-color: var(--color-border);
  vertical-align: middle;
  cursor: pointer;
  transition: background-color 120ms;
}
:where(input.rui-input[type="checkbox"][role="switch"])::before {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: calc(1.25rem - 4px);
  height: calc(1.25rem - 4px);
  border-radius: 50%;
  background-color: var(--color-surface);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--color-text) 25%, transparent);
  transition: transform 120ms;
}
:where(input.rui-input[type="checkbox"][role="switch"]:checked) {
  background-color: var(--rui-input-accent-color);
}
:where(input.rui-input[type="checkbox"][role="switch"]:checked)::before {
  transform: translateX(1rem);
}
:where(input.rui-input[type="checkbox"][role="switch"]:focus-visible) {
  outline: 2px solid var(--rui-input-accent-color);
  outline-offset: 2px;
}
:where(input.rui-input[type="checkbox"][role="switch"]:disabled) {
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  :where(.rui-input),
  :where(input.rui-input[type="checkbox"][role="switch"])::before {
    transition: none;
  }
}
`
