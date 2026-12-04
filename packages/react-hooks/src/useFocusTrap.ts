import { useEffect, useRef } from "react"
import type { RefObject } from "react"

const FOCUSABLE = `a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])`

// Active traps, last activated last: only that one handles Tab and focus rescue,
// so nested overlays (a Modal over a Drawer) don't fight over the focus.
const traps: symbol[] = []

function getFocusables(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    el => !el.hasAttribute("disabled") && !el.getAttribute("aria-hidden")
  )
}

/**
 * Keeps the focus inside `ref` while `enabled`: focuses its first focusable element
 * (or the container itself) on activation, loops Tab / Shift+Tab, pulls back a focus
 * that escaped, and restores the previously focused element on deactivation.
 * The container should have `tabIndex={-1}` so it can receive the focus.
 * `paused` suspends Tab looping and focus rescue without releasing the trap, e.g. while
 * another overlay (menu, drawer) is open above.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, enabled = true, paused = false): void {
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    if (!enabled) return

    const key = Symbol("focus-trap")
    traps.push(key)
    const isActive = () => !pausedRef.current && traps[traps.length - 1] === key
    const previouslyFocused = document.activeElement as HTMLElement | null

    // Deferred: the container may not be focusable yet in the commit that enables the trap.
    const timeout = setTimeout(() => {
      const container = ref.current
      if (!container) return
      ;(getFocusables(container)[0] ?? container).focus()
    }, 0)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !isActive()) return
      const container = ref.current
      if (!container) return
      const focusables = getFocusables(container)
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (event.shiftKey) {
        if (active === first || !container.contains(active)) {
          last.focus()
          event.preventDefault()
        }
      } else if (active === last || !container.contains(active)) {
        first.focus()
        event.preventDefault()
      }
    }

    const onFocusIn = (event: FocusEvent) => {
      if (!isActive()) return
      const container = ref.current
      if (container && !container.contains(event.target as Node)) container.focus()
    }

    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("focusin", onFocusIn)

    return () => {
      clearTimeout(timeout)
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("focusin", onFocusIn)
      traps.splice(traps.indexOf(key), 1)
      previouslyFocused?.focus?.()
    }
  }, [enabled, ref])
}
