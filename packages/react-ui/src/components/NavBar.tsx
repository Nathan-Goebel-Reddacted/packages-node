import type { CSSProperties, ReactNode } from "react"
import { useStyle } from "../style/useStyle.js"

type NavBarProps = {
  /**
   * Anything: logo, router links, buttons, selects. Direct `a` / `button` children get
   * a default look; mark the current one with `aria-current="page"` (react-router's
   * NavLink does it for you) or `aria-pressed="true"` to render it pressed.
   */
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function NavBar({ children, className, style }: NavBarProps) {
  useStyle("navbar", navBarCss)
  return (
    <nav className={className ? `rui-navbar ${className}` : "rui-navbar"} style={style}>
      {children}
    </nav>
  )
}

/** Takes the free space, pushing the following children to the right. */
function Spacer() {
  return <span className="rui-navbar-spacer" aria-hidden="true" />
}

NavBar.Spacer = Spacer

// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const navBarCss = `
:where(.rui-navbar) {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 1.5rem;
  height: 56px;
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-surface);
}
:where(.rui-navbar-spacer) {
  flex: 1;
}
:where(.rui-navbar img) {
  display: block;
  max-height: 32px;
}
:where(.rui-navbar) > :where(a, button) {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.75rem;
  border: none;
  border-radius: 6px;
  background-color: transparent;
  color: var(--color-text-muted);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
}
:where(.rui-navbar) > :where(a, button):hover {
  color: var(--color-text);
}
:where(.rui-navbar) > :where([aria-current="page"], [aria-pressed="true"]) {
  background-color: var(--color-border);
  color: var(--color-text);
}
`
