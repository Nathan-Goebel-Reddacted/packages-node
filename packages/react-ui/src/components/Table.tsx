import { useMemo, useState } from "react"
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from "react"
import { resolveColor } from "../style/resolveColor.js"
import { tableCss } from "../style/tableCss.js"
import { toLength } from "../style/toLength.js"
import { useStyle } from "../style/useStyle.js"
import { Skeleton } from "./Skeleton.js"

export type SortState = { key: string; direction: "asc" | "desc" } | null

export type TableColumn<T> = {
  key: string
  header: ReactNode
  /** Defaults to `row[key]`. */
  cell?: (row: T) => ReactNode
  sortable?: boolean
  /** Ascending order. Defaults to numbers, dates, then strings (locale aware), empty values last. */
  compare?: (a: T, b: T) => number
  /** Numbers are pixels. */
  width?: string | number
  align?: "left" | "center" | "right"
}

type TableProps<T> = {
  columns: TableColumn<T>[]
  data: T[]
  rowKey: keyof T | ((row: T) => string)
  /** Controlled sort: the project sorts `data` itself (e.g. server side). */
  sort?: SortState
  /** Uncontrolled sort: the table sorts `data`, starting with this. */
  defaultSort?: SortState
  onSortChange?: (sort: SortState) => void
  /** Row selection by click or Space / Enter. Defaults to `"none"`. */
  selectionMode?: "none" | "single" | "multiple"
  /** Controlled selection (row keys). */
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (keys: string[]) => void
  /** Shown instead of the rows when `data` is empty. */
  empty?: ReactNode
  /** Shows `loadingRows` skeleton rows instead of the data. */
  loading?: boolean
  /** Defaults to 3. */
  loadingRows?: number
  /** Defaults to `"horizontal"`. */
  borders?: "horizontal" | "grid" | "none"
  /** Header stays visible while scrolling; give the table (or its wrapper) a limited height. */
  stickyHeader?: boolean
  /** Cell padding, e.g. `"0.375rem 0.625rem"`. */
  density?: string
  /** Hover and selection tint. `"--color-x"` reads the theme variable. Defaults to `"--color-primary"`. */
  color?: string
  /** Row hover tint; on by default when rows are selectable. */
  hover?: boolean
  className?: string
  style?: CSSProperties
}

const INTERACTIVE = "a, button, input, select, textarea, label, [role='button']"

function defaultCompare(a: unknown, b: unknown): number {
  const emptyA = a === null || a === undefined || a === ""
  const emptyB = b === null || b === undefined || b === ""
  if (emptyA || emptyB) return emptyA === emptyB ? 0 : emptyA ? 1 : -1
  if (typeof a === "number" && typeof b === "number") return a - b
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  return String(a).localeCompare(String(b), undefined, { numeric: true })
}

function nextSort(current: SortState, key: string): SortState {
  if (current?.key !== key) return { key, direction: "asc" }
  return current.direction === "asc" ? { key, direction: "desc" } : null
}

export function Table<T>({
  columns,
  data,
  rowKey,
  sort: controlledSort,
  defaultSort = null,
  onSortChange,
  selectionMode = "none",
  selected: controlledSelected,
  defaultSelected = [],
  onSelectedChange,
  empty,
  loading = false,
  loadingRows = 3,
  borders = "horizontal",
  stickyHeader = false,
  density,
  color,
  hover,
  className,
  style,
}: TableProps<T>) {
  useStyle("table", tableCss)

  const [uncontrolledSort, setUncontrolledSort] = useState<SortState>(defaultSort)
  const sortControlled = controlledSort !== undefined
  const sort = sortControlled ? controlledSort : uncontrolledSort

  const [uncontrolledSelected, setUncontrolledSelected] = useState<string[]>(defaultSelected)
  const selected = controlledSelected ?? uncontrolledSelected
  const selectable = selectionMode !== "none"

  const getKey = (row: T) => (typeof rowKey === "function" ? rowKey(row) : String(row[rowKey]))

  // Depends on the sorted column's compare, not on `columns` (usually a new array each render).
  const sortColumn = sort ? columns.find(c => c.key === sort.key) : undefined
  const sortKey = sortColumn?.key
  const sortCompare = sortColumn?.compare
  const direction = sort?.direction
  const rows = useMemo(() => {
    if (sortControlled || sortKey === undefined) return data
    const compare = sortCompare ?? ((a: T, b: T) => defaultCompare(a[sortKey as keyof T], b[sortKey as keyof T]))
    const sign = direction === "asc" ? 1 : -1
    return [...data].sort((a, b) => sign * compare(a, b))
  }, [data, sortKey, sortCompare, direction, sortControlled])

  const changeSort = (key: string) => {
    const next = nextSort(sort, key)
    if (!sortControlled) setUncontrolledSort(next)
    onSortChange?.(next)
  }

  const toggleRow = (key: string) => {
    const isSelected = selected.includes(key)
    const next =
      selectionMode === "single"
        ? isSelected
          ? []
          : [key]
        : isSelected
          ? selected.filter(k => k !== key)
          : [...selected, key]
    if (controlledSelected === undefined) setUncontrolledSelected(next)
    onSelectedChange?.(next)
  }

  const onRowClick = (event: MouseEvent<HTMLTableRowElement>, key: string) => {
    // A click on a button or link inside a cell is its own action, not a selection.
    const interactive = (event.target as Element).closest(INTERACTIVE)
    if (interactive && event.currentTarget.contains(interactive)) return
    toggleRow(key)
  }

  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, key: string) => {
    if (event.target !== event.currentTarget || (event.key !== " " && event.key !== "Enter")) return
    event.preventDefault()
    toggleRow(key)
  }

  const cellStyle = (column: TableColumn<T>): CSSProperties | undefined =>
    column.align || column.width !== undefined ? { textAlign: column.align, width: toLength(column.width) } : undefined

  let body: ReactNode
  if (loading) {
    body = Array.from({ length: loadingRows }, (_, i) => (
      <tr key={i}>
        {columns.map(column => (
          <td key={column.key}>
            <Skeleton />
          </td>
        ))}
      </tr>
    ))
  } else if (rows.length === 0) {
    body = (
      <tr>
        <td className="rui-table-empty" colSpan={columns.length}>
          {empty}
        </td>
      </tr>
    )
  } else {
    body = rows.map(row => {
      const key = getKey(row)
      const isSelected = selectable && selected.includes(key)
      return (
        <tr
          key={key}
          aria-selected={selectable ? isSelected : undefined}
          tabIndex={selectable ? 0 : undefined}
          onClick={selectable ? event => onRowClick(event, key) : undefined}
          onKeyDown={selectable ? event => onRowKeyDown(event, key) : undefined}
        >
          {columns.map(column => (
            <td key={column.key} style={cellStyle(column)}>
              {column.cell ? column.cell(row) : (row[column.key as keyof T] as ReactNode)}
            </td>
          ))}
        </tr>
      )
    })
  }

  return (
    <div className="rui-table-wrap">
      <table
        className={className ? `rui-table ${className}` : "rui-table"}
        data-borders={borders}
        data-sticky-header={stickyHeader || undefined}
        data-hover={(hover ?? selectable) || undefined}
        aria-multiselectable={selectionMode === "multiple" || undefined}
        aria-busy={loading || undefined}
        style={
          {
            "--rui-table-cell-padding": density,
            "--rui-table-accent": color && resolveColor(color),
            ...style,
          } as CSSProperties
        }
      >
        <thead>
          <tr>
            {columns.map(column => {
              const sorted = sort?.key === column.key ? sort.direction : undefined
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                  style={cellStyle(column)}
                >
                  {column.sortable ? (
                    <button type="button" className="rui-table-sort" onClick={() => changeSort(column.key)}>
                      {column.header}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>{body}</tbody>
      </table>
    </div>
  )
}
