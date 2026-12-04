import { useCallback, useEffect, useRef, useState } from "react"
import type { DependencyList } from "react"

export type AsyncStatus = "loading" | "ready" | "error"

export type AsyncResult<T> = {
  data: T | null
  status: AsyncStatus
  error: unknown
  /** Runs the task again. Wire it to a retry button. */
  retry: () => void
}

type State<T> = { data: T | null; status: AsyncStatus; error: unknown }

function isAbort(cause: unknown): boolean {
  return cause instanceof Error && cause.name === "AbortError"
}

/**
 * Runs an abortable async task and tracks its three states.
 *
 * The task receives an AbortSignal that fires when the dependencies change or the
 * component unmounts, so a stale response can never overwrite a fresh one. An aborted
 * task is not an error and leaves the state untouched.
 */
export function useAsync<T>(task: (signal: AbortSignal) => Promise<T>, deps: DependencyList = []): AsyncResult<T> {
  const [state, setState] = useState<State<T>>({ data: null, status: "loading", error: null })
  const [attempt, setAttempt] = useState(0)

  // La tâche est le plus souvent une closure recréée à chaque rendu : la garder dans un
  // ref laisse les dépendances déclarées seules maîtresses du redéclenchement.
  const taskRef = useRef(task)
  taskRef.current = task

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    setState(current => ({ ...current, status: "loading" }))

    taskRef.current(controller.signal).then(
      data => {
        if (active) setState({ data, status: "ready", error: null })
      },
      error => {
        if (!active || controller.signal.aborted || isAbort(error)) return
        setState({ data: null, status: "error", error })
      }
    )

    return () => {
      active = false
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt])

  const retry = useCallback(() => setAttempt(n => n + 1), [])

  return { ...state, retry }
}
