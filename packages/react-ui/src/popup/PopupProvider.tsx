import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties, ReactNode } from "react"
import { createErrorRules, createGraphqlErrorRules } from "./errorRules.js"
import type { FetchErrorReport, GraphqlErrorRulesOptions } from "./errorRules.js"
import { createInterceptedFetch } from "./fetchInterceptor.js"
import { PopupHost } from "./PopupHost.js"
import type { ToastBox } from "./PopupHost.js"
import { PopupContext } from "./usePopup.js"
import type { PopupApi, PushOptions } from "./usePopup.js"

type InterceptedFetch = typeof fetch & { __popupIntercepted?: true }

/** Which `window.fetch` failures raise a popup on their own; `false` leaves fetch untouched. */
export type InterceptFetchMode = false | "rest" | "graphql"

export type ToastGroupConfig = {
  /** `"--color-x"` reads the theme variable; anything else is a raw CSS color. Defaults to the provider's `color`. */
  color?: string
  /** Closes the group's box this many ms after its last message. Absent or 0: stays until closed. */
  duration?: number
  /** Added to the group's `.rui-toast` box. */
  className?: string
}

type PopupProviderProps = GraphqlErrorRulesOptions & {
  children: ReactNode
  closeLabel?: string
  /** Groups the project uses, by name. Undeclared groups are accepted with the defaults. */
  groups?: Record<string, ToastGroupConfig>
  /** Default color of every box. `"--color-x"` reads the theme variable. Defaults to `"--color-primary"`. */
  color?: string
  /**
   * Installs a `window.fetch` interceptor that raises popups by itself: `"rest"` reads HTTP
   * statuses, `"graphql"` also reads the `errors` array on `graphqlPaths`. Off by default.
   * Intercepted messages clear as soon as the next request starts; pushed ones stay.
   */
  interceptFetch?: InterceptFetchMode
  /** Group of intercepted fetch failures. Omitted: the anonymous default group. */
  fetchGroup?: string
  /** Called for every intercepted failure, with the method, URL and status behind it. */
  onReport?: (report: FetchErrorReport) => void
  /** Set on the `.rui-toasts` container, e.g. to move it. */
  className?: string
  style?: CSSProperties
}

// Anonymous group used by push() without `group` and by fetch without `fetchGroup`.
const DEFAULT_GROUP = ""

type ToastItem = { id: number; dedupKey: string | null; content: ReactNode; fromFetch: boolean }
type ToastGroup = { name: string; items: ToastItem[] }

let nextItemId = 0

function addItem(groups: ToastGroup[], name: string, item: ToastItem): ToastGroup[] {
  const group = groups.find(g => g.name === name)
  if (!group) return [...groups, { name, items: [item] }]
  if (item.dedupKey !== null && group.items.some(i => i.dedupKey === item.dedupKey)) return groups
  return groups.map(g => (g === group ? { name, items: [...g.items, item] } : g))
}

function removeFetchItems(groups: ToastGroup[]): ToastGroup[] {
  if (!groups.some(g => g.items.some(i => i.fromFetch))) return groups
  return groups
    .map(g => ({ name: g.name, items: g.items.filter(i => !i.fromFetch) }))
    .filter(g => g.items.length > 0)
}

export function PopupProvider({
  children,
  closeLabel,
  groups: groupConfigs,
  color = "--color-primary",
  interceptFetch = false,
  fetchGroup = DEFAULT_GROUP,
  onReport,
  className,
  style,
  ...ruleOptions
}: PopupProviderProps) {
  const [groups, setGroups] = useState<ToastGroup[]>([])

  // L'interception ne s'installe qu'une fois : le callback, lui, peut changer d'un rendu à
  // l'autre sans avoir à la réinstaller.
  const reportRef = useRef(onReport)
  reportRef.current = onReport

  // Options arrive as literals: reading them through refs keeps the interceptor from being
  // reinstalled, and push() stable, on every parent render.
  const ruleOptionsRef = useRef(ruleOptions)
  ruleOptionsRef.current = ruleOptions
  const groupConfigsRef = useRef(groupConfigs)
  groupConfigsRef.current = groupConfigs
  const fetchGroupRef = useRef(fetchGroup)
  fetchGroupRef.current = fetchGroup

  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  const dismiss = useCallback((group?: string) => {
    if (group === undefined) {
      timers.current.forEach(clearTimeout)
      timers.current.clear()
      setGroups([])
      return
    }
    clearTimeout(timers.current.get(group))
    timers.current.delete(group)
    setGroups(current => (current.some(g => g.name === group) ? current.filter(g => g.name !== group) : current))
  }, [])

  const add = useCallback(
    (group: string, content: ReactNode, dedupKey: string | null, fromFetch: boolean) => {
      setGroups(current => addItem(current, group, { id: nextItemId++, dedupKey, content, fromFetch }))
      // The group's timer restarts with every message.
      const duration = groupConfigsRef.current?.[group]?.duration
      if (duration) {
        clearTimeout(timers.current.get(group))
        timers.current.set(
          group,
          setTimeout(() => dismiss(group), duration)
        )
      }
    },
    [dismiss]
  )

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (!interceptFetch) return

    const original = window.fetch as InterceptedFetch
    if (original.__popupIntercepted) return

    const rules =
      interceptFetch === "graphql"
        ? createGraphqlErrorRules(ruleOptionsRef.current)
        : createErrorRules(ruleOptionsRef.current)

    const intercepted = createInterceptedFetch(
      original,
      {
        onRequestStart: () => setGroups(removeFetchItems),
        onError: message => add(fetchGroupRef.current, message, message, true),
        onReport: report => reportRef.current?.(report),
      },
      rules
    ) as InterceptedFetch
    intercepted.__popupIntercepted = true
    window.fetch = intercepted

    return () => {
      window.fetch = original
    }
  }, [interceptFetch, add])

  const push = useCallback(
    (content: ReactNode, options?: PushOptions) => {
      const dedupKey = options?.id ?? (typeof content === "string" ? content : null)
      add(options?.group ?? DEFAULT_GROUP, content, dedupKey, false)
    },
    [add]
  )

  const api = useMemo<PopupApi>(() => ({ push, dismiss }), [push, dismiss])

  const boxes = groups.map<ToastBox>(group => {
    const config = groupConfigs?.[group.name]
    return {
      group: group.name,
      color: config?.color ?? color,
      className: config?.className,
      items: group.items.map(item => ({ id: item.id, content: item.content })),
    }
  })

  return (
    <PopupContext.Provider value={api}>
      {children}
      <PopupHost boxes={boxes} onDismiss={dismiss} closeLabel={closeLabel} className={className} style={style} />
    </PopupContext.Provider>
  )
}
