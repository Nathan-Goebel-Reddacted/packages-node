import { useRef, useState, useEffect } from "react"

/**
 * Returns true for ~600ms whenever `value` changes between fetches.
 * @param animationsEnabled Pass false to disable (e.g. from user preferences or prefers-reduced-motion)
 */
export function useValueChange(
  value: string,
  fetchedAt: number | null,
  animationsEnabled = true
): boolean {
  const prevValueRef = useRef<string | undefined>(undefined)
  const [changed, setChanged] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!animationsEnabled || fetchedAt === null) return

    if (prevValueRef.current === undefined) {
      prevValueRef.current = value
      return
    }

    if (value !== prevValueRef.current) {
      prevValueRef.current = value
      setChanged(true)
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setChanged(false), 600)
    }
  }, [fetchedAt]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current) }, [])

  return changed && animationsEnabled
}
