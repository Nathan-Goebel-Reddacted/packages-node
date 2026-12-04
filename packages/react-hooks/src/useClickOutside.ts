import { useEffect } from "react"
import type { RefObject } from "react"

/**
 * Calls the handler on a pointer press outside every given element.
 *
 * Listens on mousedown rather than click: a press that starts outside and ends inside
 * should still dismiss, and the handler runs before the target rerenders.
 */
export function useClickOutside(
  refs: Array<RefObject<HTMLElement | null>>,
  handler: () => void,
  enabled = true
): void {
  useEffect(() => {
    if (!enabled) return

    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (refs.some(ref => ref.current?.contains(target))) return
      handler()
    }

    document.addEventListener("mousedown", onMouseDown)
    return () => document.removeEventListener("mousedown", onMouseDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, handler, ...refs])
}
