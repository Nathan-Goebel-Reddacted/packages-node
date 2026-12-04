import { useEffect, useState } from "react"
import type { CSSProperties, KeyboardEvent, ReactNode } from "react"
import { paginationCss } from "../style/paginationCss.js"
import { resolveColor, resolveOnColor } from "../style/resolveColor.js"
import { useStyle } from "../style/useStyle.js"
import { isDev } from "../utils/isDev.js"
import { getPaginationItems } from "./paginationItems.js"
import type { PaginationItem } from "./paginationItems.js"

type PaginationLabels = {
  nav?: string
  first?: string
  previous?: string
  next?: string
  last?: string
  page?: (page: number) => string
  jumpTo?: string
}

type ItemProps = {
  className: string
  "aria-current"?: "page"
  "aria-label"?: string
  disabled?: boolean
  onClick: () => void
}

type PaginationProps = {
  /** 1-based. */
  page: number
  /** Number of pages. */
  total: number
  onPageChange: (page: number) => void
  /** Pages shown on each side of the current one. Defaults to 1. */
  siblings?: number
  /** First / last buttons. Defaults to true. */
  showEdges?: boolean
  /** Adds a number field to type the page to go to. */
  jumpTo?: boolean
  /** Accessible names; the buttons only show symbols. */
  labels?: PaginationLabels
  /** Renders an item yourself, e.g. as a router link; ellipses are not passed here. */
  renderItem?: (item: Exclude<PaginationItem, { type: "ellipsis" }>, props: ItemProps) => ReactNode
  /** Current page color. `"--color-x"` reads the theme variable. Defaults to `"--color-primary"`. */
  color?: string
  className?: string
  style?: CSSProperties
}

const SYMBOLS = { first: "«", previous: "‹", next: "›", last: "»" }

export function Pagination({
  page,
  total,
  onPageChange,
  siblings = 1,
  showEdges = true,
  jumpTo = false,
  labels = {},
  renderItem,
  color = "--color-primary",
  className,
  style,
}: PaginationProps) {
  useStyle("pagination", paginationCss)
  const last = Math.max(1, total)
  const current = Math.min(Math.max(1, page), last)
  const [draft, setDraft] = useState("")

  const missingLabels = !labels.previous || !labels.next
  useEffect(() => {
    if (missingLabels && isDev()) {
      console.warn("Pagination: pass labels.previous and labels.next, the buttons only show symbols.")
    }
  }, [missingLabels])

  const goTo = (target: number) => {
    if (target !== current) onPageChange(target)
  }

  const submitDraft = () => {
    const target = Number.parseInt(draft, 10)
    setDraft("")
    if (Number.isNaN(target)) return
    goTo(Math.min(Math.max(1, target), last))
  }

  const onJumpKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") submitDraft()
  }

  const items = getPaginationItems(current, last, siblings, showEdges)

  return (
    <nav
      aria-label={labels.nav}
      className={className ? `rui-pagination ${className}` : "rui-pagination"}
      style={
        {
          "--rui-pagination-accent": resolveColor(color),
          "--rui-pagination-on": resolveOnColor(color),
          ...style,
        } as CSSProperties
      }
    >
      <ul>
        {items.map((item, index) => {
          if (item.type === "ellipsis") {
            return (
              <li key={`ellipsis-${index}`}>
                <span className="rui-pagination-ellipsis" aria-hidden="true">
                  …
                </span>
              </li>
            )
          }

          const isPage = item.type === "page"
          const props: ItemProps = {
            className: "rui-pagination-item",
            "aria-current": isPage && item.current ? "page" : undefined,
            "aria-label": isPage ? labels.page?.(item.page) : labels[item.type],
            disabled: isPage ? undefined : item.disabled,
            onClick: () => goTo(item.page),
          }
          const key = isPage ? `page-${item.page}` : item.type
          return (
            <li key={key}>
              {renderItem ? (
                renderItem(item, props)
              ) : (
                <button type="button" {...props}>
                  {isPage ? item.page : SYMBOLS[item.type]}
                </button>
              )}
            </li>
          )
        })}
        {jumpTo && (
          <li>
            <input
              type="number"
              className="rui-input rui-pagination-jump"
              min={1}
              max={last}
              inputMode="numeric"
              placeholder={String(current)}
              aria-label={labels.jumpTo}
              value={draft}
              onChange={event => setDraft(event.target.value)}
              onKeyDown={onJumpKeyDown}
              onBlur={submitDraft}
              // Inline because rui-input's full width may be injected after this sheet.
              style={{ width: "var(--rui-pagination-jump-width, 4.5rem)" }}
            />
          </li>
        )}
      </ul>
    </nav>
  )
}
