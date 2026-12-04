export type PaginationItem =
  | { type: "page"; page: number; current: boolean }
  | { type: "first" | "previous" | "next" | "last"; page: number; disabled: boolean }
  | { type: "ellipsis" }

/**
 * Items to render for `page` of `total` (1-based): edges, previous / next, the first and
 * last pages, `siblings` pages around the current one, and ellipses for the gaps.
 * A gap of a single page shows that page instead of an ellipsis.
 */
export function getPaginationItems(page: number, total: number, siblings: number, showEdges: boolean): PaginationItem[] {
  const last = Math.max(1, total)
  const current = Math.min(Math.max(1, page), last)

  const shown = new Set([1, last])
  for (let p = current - siblings; p <= current + siblings; p++) {
    if (p >= 1 && p <= last) shown.add(p)
  }
  const pages = [...shown].sort((a, b) => a - b)

  const items: PaginationItem[] = []
  if (showEdges) items.push({ type: "first", page: 1, disabled: current === 1 })
  items.push({ type: "previous", page: current - 1, disabled: current === 1 })

  let previous = 0
  for (const p of pages) {
    if (p - previous === 2) items.push({ type: "page", page: p - 1, current: false })
    else if (p - previous > 2) items.push({ type: "ellipsis" })
    items.push({ type: "page", page: p, current: p === current })
    previous = p
  }

  items.push({ type: "next", page: current + 1, disabled: current === last })
  if (showEdges) items.push({ type: "last", page: last, disabled: current === last })
  return items
}
