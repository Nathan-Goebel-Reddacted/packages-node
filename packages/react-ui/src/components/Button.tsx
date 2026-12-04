import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react"
import { toLength } from "../style/toLength.js"
import { useStyle } from "../style/useStyle.js"
import { Spinner } from "./Spinner.js"

export type ButtonVariant = "solid" | "outline" | "ghost"

/** Name of a theme variable, e.g. `"--color-primary"`. */
export type ThemeColorVar = `--color-${string}`

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Shape: filled, bordered or text only. Defaults to `"solid"`. */
  variant?: ButtonVariant
  /**
   * Theme variable used by the button. Text on a solid background reads the matching
   * `--color-on-x` variable, falling back to `--color-bg`. Defaults to `"--color-primary"`.
   */
  color?: ThemeColorVar
  /** Numbers are pixels; strings are any CSS length (`"100%"`, `"2.5rem"`). */
  width?: string | number
  height?: string | number
  /** Shows a spinner instead of the content, keeping the width, and disables the button. */
  loading?: boolean
  children: ReactNode
}

export function Button({
  variant = "solid",
  color = "--color-primary",
  width,
  height,
  loading = false,
  disabled,
  className,
  style,
  children,
  ...props
}: ButtonProps) {
  useStyle("button", buttonCss)

  const onColor = color.replace(/^--color-/, "--color-on-")
  const buttonStyle = {
    "--rui-btn-color": `var(${color})`,
    "--rui-btn-on": `var(${onColor}, var(--color-bg))`,
    width: toLength(width),
    height: toLength(height),
    ...style,
  } as CSSProperties

  return (
    <button
      {...props}
      className={className ? `rui-button ${className}` : "rui-button"}
      data-variant={variant}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      style={buttonStyle}
    >
      <span className="rui-button-label">{children}</span>
      {loading && <Spinner className="rui-button-spinner" aria-hidden="true" />}
    </button>
  )
}

// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const buttonCss = `
:where(.rui-button) {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--rui-btn-color);
  border-radius: 6px;
  background-color: var(--rui-btn-color);
  color: var(--rui-btn-on);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 120ms, border-color 120ms;
}
:where(.rui-button[data-variant="solid"]:hover:not(:disabled)) {
  background-color: color-mix(in srgb, var(--rui-btn-color) 85%, black);
  border-color: color-mix(in srgb, var(--rui-btn-color) 85%, black);
}
:where(.rui-button[data-variant="outline"], .rui-button[data-variant="ghost"]) {
  background-color: transparent;
  color: var(--rui-btn-color);
}
:where(.rui-button[data-variant="ghost"]) {
  border-color: transparent;
}
:where(.rui-button[data-variant="outline"]:hover:not(:disabled), .rui-button[data-variant="ghost"]:hover:not(:disabled)) {
  background-color: color-mix(in srgb, var(--rui-btn-color) 12%, transparent);
}
:where(.rui-button:focus-visible) {
  outline: 2px solid var(--rui-btn-color);
  outline-offset: 2px;
}
:where(.rui-button:disabled) {
  opacity: 0.4;
  cursor: not-allowed;
}
:where(.rui-button[aria-busy="true"]) {
  opacity: 1;
  cursor: progress;
}
:where(.rui-button-label) {
  display: contents;
}
:where(.rui-button[aria-busy="true"] > .rui-button-label) {
  visibility: hidden;
}
:where(.rui-button-spinner) {
  position: absolute;
  inset: 0;
  margin: auto;
}
`
