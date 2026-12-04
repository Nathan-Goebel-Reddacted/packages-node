import { createContext, useContext, useId, useState } from "react"
import type { CSSProperties, HTMLAttributes, KeyboardEvent, ReactNode } from "react"
import { resolveColor } from "../style/resolveColor.js"
import { tabsCss } from "../style/tabsCss.js"
import { useStyle } from "../style/useStyle.js"

type TabsContextValue = {
  value: string | undefined
  select: (value: string) => void
  baseId: string
  variant: "underline" | "pill"
  orientation: "horizontal" | "vertical"
  color: string
  keepMounted: boolean
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabsContext(part: string): TabsContextValue {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error(`Tabs.${part} must be used within Tabs`)
  return ctx
}

// Values are free strings: whitespace is not allowed in ids.
const idPart = (value: string) => value.replace(/\s/g, "_")
const tabId = (baseId: string, value: string) => `${baseId}-tab-${idPart(value)}`
const panelId = (baseId: string, value: string) => `${baseId}-panel-${idPart(value)}`

type TabsProps = {
  /** Controlled mode: the active tab's value. */
  value?: string
  /** Uncontrolled mode: the tab active on mount. */
  defaultValue?: string
  onChange?: (value: string) => void
  /** Defaults to `"underline"`. */
  variant?: "underline" | "pill"
  /** Defaults to `"horizontal"`. */
  orientation?: "horizontal" | "vertical"
  /** `"--color-x"` reads the theme variable; anything else is a raw CSS color. Defaults to `"--color-primary"`. */
  color?: string
  /** Keeps inactive panels mounted (and hidden) instead of unmounting them. */
  keepMounted?: boolean
  className?: string
  style?: CSSProperties
  children: ReactNode
}

export function Tabs({
  value: controlledValue,
  defaultValue,
  onChange,
  variant = "underline",
  orientation = "horizontal",
  color = "--color-primary",
  keepMounted = false,
  className,
  style,
  children,
}: TabsProps) {
  useStyle("tabs", tabsCss)
  const baseId = useId()
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const controlled = controlledValue !== undefined
  const value = controlled ? controlledValue : uncontrolledValue

  const select = (next: string) => {
    if (next === value) return
    if (!controlled) setUncontrolledValue(next)
    onChange?.(next)
  }

  return (
    <TabsContext.Provider value={{ value, select, baseId, variant, orientation, color, keepMounted }}>
      <div className={className} style={style}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

const NEXT_KEY = { horizontal: "ArrowRight", vertical: "ArrowDown" }
const PREV_KEY = { horizontal: "ArrowLeft", vertical: "ArrowUp" }

/** The tab list (`role="tablist"`, class `rui-tabs`). Arrow keys, Home and End move and activate. */
function List({ className, style, onKeyDown, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { select, variant, orientation, color } = useTabsContext("List")

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    const tabs = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]:not(:disabled)')
    )
    const current = tabs.indexOf(event.target as HTMLButtonElement)
    if (current === -1) return

    let next: number
    if (event.key === NEXT_KEY[orientation]) next = (current + 1) % tabs.length
    else if (event.key === PREV_KEY[orientation]) next = (current - 1 + tabs.length) % tabs.length
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = tabs.length - 1
    else return

    event.preventDefault()
    tabs[next].focus()
    const nextValue = tabs[next].dataset.value
    if (nextValue !== undefined) select(nextValue)
  }

  return (
    <div
      role="tablist"
      aria-orientation={orientation}
      {...props}
      className={className ? `rui-tabs ${className}` : "rui-tabs"}
      data-variant={variant}
      style={{ "--rui-tabs-color": resolveColor(color), ...style } as CSSProperties}
      onKeyDown={handleKeyDown}
    />
  )
}

type TabProps = HTMLAttributes<HTMLButtonElement> & {
  value: string
  disabled?: boolean
}

function Tab({ value, disabled, onClick, ...props }: TabProps) {
  const ctx = useTabsContext("Tab")
  const selected = ctx.value === value
  return (
    <button
      type="button"
      role="tab"
      id={tabId(ctx.baseId, value)}
      aria-controls={panelId(ctx.baseId, value)}
      aria-selected={selected}
      // Roving tabIndex: only the active tab is in the Tab order (every tab while none is active).
      tabIndex={selected || ctx.value === undefined ? 0 : -1}
      disabled={disabled}
      data-value={value}
      {...props}
      onClick={event => {
        onClick?.(event)
        if (!event.defaultPrevented) ctx.select(value)
      }}
    />
  )
}

type PanelProps = HTMLAttributes<HTMLDivElement> & { value: string }

function Panel({ value, ...props }: PanelProps) {
  const ctx = useTabsContext("Panel")
  const selected = ctx.value === value
  if (!selected && !ctx.keepMounted) return null
  return (
    <div
      role="tabpanel"
      id={panelId(ctx.baseId, value)}
      aria-labelledby={tabId(ctx.baseId, value)}
      tabIndex={0}
      hidden={!selected}
      {...props}
    />
  )
}

Tabs.List = List
Tabs.Tab = Tab
Tabs.Panel = Panel
