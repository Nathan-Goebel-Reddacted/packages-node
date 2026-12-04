import { createContext, useContext, useId, useRef } from "react"
import type { CSSProperties, HTMLAttributes, ReactNode, SyntheticEvent } from "react"
import { accordionCss } from "../style/accordionCss.js"
import { useStyle } from "../style/useStyle.js"

// Shared `name` of the group's <details> when exclusive: the browser keeps one open.
const AccordionContext = createContext<string | undefined>(undefined)

type AccordionProps = HTMLAttributes<HTMLDivElement> & {
  /** Only one item open at a time (native `name` on the <details>). */
  exclusive?: boolean
  /** Defaults to `"joined"`. */
  variant?: "separated" | "joined"
  /** Defaults to `"end"`. */
  chevron?: "start" | "end" | "none"
  children: ReactNode
}

export function Accordion({
  exclusive = false,
  variant = "joined",
  chevron = "end",
  className,
  ...props
}: AccordionProps) {
  useStyle("accordion", accordionCss)
  const name = useId()
  return (
    <AccordionContext.Provider value={exclusive ? name : undefined}>
      <div
        {...props}
        className={className ? `rui-accordion ${className}` : "rui-accordion"}
        data-variant={variant}
        data-chevron={chevron}
      />
    </AccordionContext.Provider>
  )
}

type AccordionItemProps = {
  title: ReactNode
  children: ReactNode
  /** Uncontrolled: open on mount. */
  defaultOpen?: boolean
  /** Controlled mode, kept in sync with the native toggle. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
  style?: CSSProperties
}

function Item({ title, children, defaultOpen = false, open, onOpenChange, className, style }: AccordionItemProps) {
  const name = useContext(AccordionContext)
  const controlled = open !== undefined

  const openRef = useRef(open)
  openRef.current = open

  // <details> toggles natively before React knows: report it. In controlled mode, once the
  // parent had a chance to re-render, put the element back if the change was not accepted
  // (not synchronously: an exclusive group would then reopen and close items in a loop).
  const onToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    const el = event.currentTarget
    if (controlled && el.open === openRef.current) return
    onOpenChange?.(el.open)
    if (!controlled) return
    requestAnimationFrame(() => {
      const wanted = openRef.current
      if (wanted !== undefined && el.open !== wanted) el.open = wanted
    })
  }

  return (
    <details
      {...({ name } as { name?: string })}
      open={controlled ? open : defaultOpen}
      onToggle={onToggle}
      className={className}
      style={style}
    >
      <summary>{title}</summary>
      <div className="rui-accordion-content">{children}</div>
    </details>
  )
}

Accordion.Item = Item
