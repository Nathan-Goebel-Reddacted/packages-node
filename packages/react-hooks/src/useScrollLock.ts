import { useEffect } from "react"

// Reference count: nested locks only release the page when the last one goes away,
// whatever the order they are released in.
let lockCount = 0
let saved: { overflow: string; paddingRight: string } | null = null

/** Blocks page scrolling while `enabled`, compensating the scrollbar width to avoid a layout shift. */
export function useScrollLock(enabled = true): void {
  useEffect(() => {
    if (!enabled) return

    const body = document.body
    if (lockCount === 0) {
      saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
      if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`
      body.style.overflow = "hidden"
    }
    lockCount++

    return () => {
      lockCount--
      if (lockCount === 0 && saved) {
        body.style.overflow = saved.overflow
        body.style.paddingRight = saved.paddingRight
        saved = null
      }
    }
  }, [enabled])
}
