import { useLayoutEffect, useState, useSyncExternalStore } from "react"

const BASE_Z_INDEX = 1000
const Z_INDEX_STEP = 10

// Global stack of open overlays, last opened on top.
let stack: readonly symbol[] = []
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return stack
}

function setStack(next: readonly symbol[]) {
  stack = next
  listeners.forEach(listener => listener())
}

/**
 * Registers an overlay in a page-wide stack while `enabled`.
 * `isTop` is true for the last opened overlay only (the one that should react to Escape);
 * `zIndex` puts every overlay above the ones opened before it.
 */
export function useOverlayStack(enabled = true): { isTop: boolean; zIndex: number } {
  const [key] = useState(() => Symbol("overlay"))

  // Layout effect: the z-index is known before the overlay is painted.
  useLayoutEffect(() => {
    if (!enabled) return
    setStack([...stack, key])
    return () => setStack(stack.filter(k => k !== key))
  }, [enabled, key])

  const current = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const index = current.indexOf(key)
  if (index === -1) return { isTop: false, zIndex: BASE_Z_INDEX }
  return { isTop: index === current.length - 1, zIndex: BASE_Z_INDEX + index * Z_INDEX_STEP }
}
