import { useLayoutEffect, useState } from "react"
import type { RefObject } from "react"

export type ElementSize = { width: number; height: number }

/**
 * Observed size of an element. Null until the first measure.
 *
 * useLayoutEffect rather than useEffect: the first measure lands before paint, so a
 * layout that depends on it never flashes at a default size before settling.
 */
export function useElementSize(ref: RefObject<HTMLElement | null>): ElementSize | null {
  const [size, setSize] = useState<ElementSize | null>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const measure = ({ width, height }: ElementSize) => setSize({ width, height })

    const rect = element.getBoundingClientRect()
    measure({ width: rect.width, height: rect.height })

    const observer = new ResizeObserver(entries => {
      const rect = entries[0]?.contentRect
      if (rect) measure({ width: rect.width, height: rect.height })
    })
    observer.observe(element)

    return () => observer.disconnect()
  }, [ref])

  return size
}
