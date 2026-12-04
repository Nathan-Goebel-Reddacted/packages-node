import { useCallback, useMemo, useSyncExternalStore } from "react"

// Drawers opened by call, by id. Kept apart from Drawer.tsx so the component file
// only exports components (react-refresh rule).
const openIds = new Set<string>()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function setDrawerOpen(id: string, open: boolean) {
  if (openIds.has(id) === open) return
  if (open) openIds.add(id)
  else openIds.delete(id)
  listeners.forEach(listener => listener())
}

export function openDrawer(id: string): void {
  setDrawerOpen(id, true)
}

export function closeDrawer(id: string): void {
  setDrawerOpen(id, false)
}

export function toggleDrawer(id: string): void {
  setDrawerOpen(id, !openIds.has(id))
}

/** Reads whether drawer `id` is open by call, with bound `open` / `close` / `toggle`. */
export function useDrawer(id: string): { isOpen: boolean; open: () => void; close: () => void; toggle: () => void } {
  const getSnapshot = useCallback(() => openIds.has(id), [id])
  const isOpen = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return useMemo(
    () => ({
      isOpen,
      open: () => openDrawer(id),
      close: () => closeDrawer(id),
      toggle: () => toggleDrawer(id),
    }),
    [id, isOpen]
  )
}
