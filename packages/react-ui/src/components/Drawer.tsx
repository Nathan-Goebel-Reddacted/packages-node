import { useEffect, useRef, useState } from "react"
import type { CSSProperties, FocusEvent, ReactNode } from "react"
import { createPortal } from "react-dom"
import { useOverlayStack } from "@-reddacted-/react-hooks"
import { toLength } from "../style/toLength.js"
import { useStyle } from "../style/useStyle.js"
import { useDrawer } from "./drawerStore.js"

export type DrawerSide = "left" | "right" | "top" | "bottom"

/**
 * - `fixed`: always open, in the page flow.
 * - `hover`: a rail in the flow that expands over the page while hovered or focused.
 * - `manual`: opened and closed by call only (`openDrawer` / `closeDrawer` / `toggleDrawer`), over the page.
 * - `hover-manual`: both; opened by call it stays pinned until closed by call.
 */
export type DrawerMode = "fixed" | "hover" | "manual" | "hover-manual"

type DrawerProps = {
  id: string
  /** Defaults to `"left"`. */
  side?: DrawerSide
  /** Defaults to `"manual"`. */
  mode?: DrawerMode
  /** Width for left / right, height for top / bottom. Numbers are pixels. Defaults to 320. */
  size?: string | number
  /** Rail size in `hover` / `hover-manual` modes. Numbers are pixels. Defaults to 56. */
  collapsedSize?: string | number
  /** Controlled mode: the parent owns visibility and calls by id are ignored. */
  open?: boolean
  /** Called when the drawer asks to change state (hover), in controlled mode. */
  onOpenChange?: (open: boolean) => void
  /** Delay in ms before a hovered drawer closes once the pointer leaves. Defaults to 200. */
  closeDelay?: number
  ariaLabel?: string
  className?: string
  style?: CSSProperties
  children: ReactNode
}

export function Drawer({
  id,
  side = "left",
  mode = "manual",
  size = 320,
  collapsedSize = 56,
  open,
  onOpenChange,
  closeDelay = 200,
  ariaLabel,
  className,
  style,
  children,
}: DrawerProps) {
  useStyle("drawer", drawerCss)

  const controlled = open !== undefined
  const hoverable = mode === "hover" || mode === "hover-manual"
  const callable = mode === "manual" || mode === "hover-manual"

  const { isOpen: openByCall } = useDrawer(id)
  const [hovered, setHovered] = useState(false)
  // Controlled hover-manual: remembers that the parent opened the drawer because of the
  // hover, so leaving only closes what the hover opened.
  const openedByHover = useRef(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>()

  const isOpen =
    mode === "fixed" || (controlled ? open : (callable && openByCall) || (hoverable && hovered))

  const { zIndex } = useOverlayStack(isOpen && mode !== "fixed")

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const enter = () => {
    clearTimeout(closeTimer.current)
    if (!controlled) {
      setHovered(true)
    } else if (!open) {
      openedByHover.current = true
      onOpenChange?.(true)
    }
  }

  const leave = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      if (!controlled) {
        setHovered(false)
      } else if (mode === "hover" || openedByHover.current) {
        openedByHover.current = false
        onOpenChange?.(false)
      }
    }, closeDelay)
  }

  // Focus moving between children of the drawer is not a leave.
  const blur = (e: FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget)) leave()
  }

  const sizeVars = {
    "--rui-drawer-size": toLength(size),
    "--rui-drawer-collapsed": toLength(collapsedSize),
  } as CSSProperties

  const aside = (
    <aside
      className={className ? `rui-drawer ${className}` : "rui-drawer"}
      data-side={side}
      data-mode={mode}
      data-open={isOpen || undefined}
      aria-label={ariaLabel}
      style={{ ...sizeVars, ...(isOpen && mode !== "fixed" ? { zIndex } : undefined), ...style }}
      onMouseEnter={hoverable ? enter : undefined}
      onMouseLeave={hoverable ? leave : undefined}
      onFocus={hoverable ? enter : undefined}
      onBlur={hoverable ? blur : undefined}
    >
      {children}
    </aside>
  )

  if (mode === "manual") return isOpen ? createPortal(aside, document.body) : null
  if (hoverable) {
    return (
      <div className="rui-drawer-rail" data-side={side} style={sizeVars}>
        {aside}
      </div>
    )
  }
  return aside
}

// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const drawerCss = `
:where(.rui-drawer) {
  box-sizing: border-box;
  overflow: auto;
  background-color: var(--color-surface);
}
:where(.rui-drawer[data-side="left"]) { border-right: 1px solid var(--color-border); }
:where(.rui-drawer[data-side="right"]) { border-left: 1px solid var(--color-border); }
:where(.rui-drawer[data-side="top"]) { border-bottom: 1px solid var(--color-border); }
:where(.rui-drawer[data-side="bottom"]) { border-top: 1px solid var(--color-border); }
:where(.rui-drawer[data-side="left"], .rui-drawer[data-side="right"]) { width: var(--rui-drawer-size); }
:where(.rui-drawer[data-side="top"], .rui-drawer[data-side="bottom"]) { height: var(--rui-drawer-size); }
:where(.rui-drawer[data-mode="fixed"]) { flex-shrink: 0; }

:where(.rui-drawer[data-mode="manual"]) {
  position: fixed;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--color-text) 15%, transparent);
  animation: 180ms ease-out both;
}
:where(.rui-drawer[data-mode="manual"][data-side="left"]) { top: 0; bottom: 0; left: 0; animation-name: rui-drawer-in-left; }
:where(.rui-drawer[data-mode="manual"][data-side="right"]) { top: 0; bottom: 0; right: 0; animation-name: rui-drawer-in-right; }
:where(.rui-drawer[data-mode="manual"][data-side="top"]) { top: 0; left: 0; right: 0; animation-name: rui-drawer-in-top; }
:where(.rui-drawer[data-mode="manual"][data-side="bottom"]) { bottom: 0; left: 0; right: 0; animation-name: rui-drawer-in-bottom; }

:where(.rui-drawer-rail) {
  position: relative;
  flex-shrink: 0;
}
:where(.rui-drawer-rail[data-side="left"], .rui-drawer-rail[data-side="right"]) { width: var(--rui-drawer-collapsed); }
:where(.rui-drawer-rail[data-side="top"], .rui-drawer-rail[data-side="bottom"]) { height: var(--rui-drawer-collapsed); }
:where(.rui-drawer-rail > .rui-drawer) {
  position: absolute;
  overflow: hidden;
  transition: width 150ms ease-out, height 150ms ease-out;
}
:where(.rui-drawer-rail > .rui-drawer[data-side="left"]) { top: 0; bottom: 0; left: 0; width: var(--rui-drawer-collapsed); }
:where(.rui-drawer-rail > .rui-drawer[data-side="right"]) { top: 0; bottom: 0; right: 0; width: var(--rui-drawer-collapsed); }
:where(.rui-drawer-rail > .rui-drawer[data-side="top"]) { top: 0; left: 0; right: 0; height: var(--rui-drawer-collapsed); }
:where(.rui-drawer-rail > .rui-drawer[data-side="bottom"]) { bottom: 0; left: 0; right: 0; height: var(--rui-drawer-collapsed); }
:where(.rui-drawer-rail > .rui-drawer[data-open]) {
  overflow: auto;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--color-text) 15%, transparent);
}
:where(.rui-drawer-rail > .rui-drawer[data-open][data-side="left"], .rui-drawer-rail > .rui-drawer[data-open][data-side="right"]) {
  width: var(--rui-drawer-size);
}
:where(.rui-drawer-rail > .rui-drawer[data-open][data-side="top"], .rui-drawer-rail > .rui-drawer[data-open][data-side="bottom"]) {
  height: var(--rui-drawer-size);
}

@media (prefers-reduced-motion: reduce) {
  :where(.rui-drawer, .rui-drawer-rail > .rui-drawer) {
    animation: none;
    transition: none;
  }
}
@keyframes rui-drawer-in-left { from { transform: translateX(-100%); } }
@keyframes rui-drawer-in-right { from { transform: translateX(100%); } }
@keyframes rui-drawer-in-top { from { transform: translateY(-100%); } }
@keyframes rui-drawer-in-bottom { from { transform: translateY(100%); } }
`
