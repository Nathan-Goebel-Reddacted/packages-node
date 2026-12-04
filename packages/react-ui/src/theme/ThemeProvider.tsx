import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { defaultPalette } from "./palette.js"
import { createHttpThemeStore, createLocalThemeStore } from "./store.js"
import type { ThemeStore } from "./store.js"
import type { ThemeColors, ThemeDefinition } from "./types.js"
import { useStyle } from "../style/useStyle.js"
import { inputCss } from "../style/inputCss.js"
import { loaderCss } from "../style/loaderCss.js"
import { cardCss } from "../style/cardCss.js"
import { stackCss } from "../style/stackCss.js"
import { badgeCss } from "../style/badgeCss.js"
import { tabsCss } from "../style/tabsCss.js"
import { tooltipCss } from "../style/tooltipCss.js"
import { menuCss } from "../style/menuCss.js"
import { tableCss } from "../style/tableCss.js"
import { statusCss } from "../style/statusCss.js"
import { paginationCss } from "../style/paginationCss.js"
import { breadcrumbCss } from "../style/breadcrumbCss.js"
import { accordionCss } from "../style/accordionCss.js"
import { installAttributeTooltips } from "../tooltip/attributeTooltips.js"

const SELECTION_KEY = "theme-id"

type ThemeContextValue = {
  themes: ThemeDefinition[]
  defaultId: string | null
  currentId: string | null
  currentColors: ThemeColors
  selectTheme: (id: string) => void
  basePalette: ThemeColors
  store: ThemeStore
  reload: () => Promise<void>
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

type ThemeProviderProps = {
  children: ReactNode
  apiUrl?: string
  store?: ThemeStore
  basePalette?: ThemeColors
  selectionKey?: string
}

function readSelection(key: string): string | null {
  if (typeof localStorage === "undefined") return null
  return localStorage.getItem(key)
}

export function ThemeProvider({
  children,
  apiUrl,
  store,
  basePalette = defaultPalette,
  selectionKey = SELECTION_KEY,
}: ThemeProviderProps) {
  // Class-only styles (`rui-*` put by the project on its own elements) live here:
  // the provider is always mounted.
  useStyle("input", inputCss)
  useStyle("loader", loaderCss)
  useStyle("card", cardCss)
  useStyle("stack", stackCss)
  useStyle("badge", badgeCss)
  useStyle("tabs", tabsCss)
  useStyle("tooltip", tooltipCss)
  useStyle("menu", menuCss)
  useStyle("table", tableCss)
  useStyle("status", statusCss)
  useStyle("pagination", paginationCss)
  useStyle("breadcrumb", breadcrumbCss)
  useStyle("accordion", accordionCss)

  // `data-rui-tooltip` on any element: one set of delegated listeners for the page.
  useEffect(() => installAttributeTooltips(), [])

  const resolvedStore = useMemo(
    () => store ?? (apiUrl ? createHttpThemeStore(apiUrl) : createLocalThemeStore()),
    [store, apiUrl]
  )

  const [themes, setThemes] = useState<ThemeDefinition[]>([])
  const [defaultId, setDefaultId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(() => readSelection(selectionKey))

  const reload = useCallback(async () => {
    const catalog = await resolvedStore.loadVisible()
    setThemes(catalog.themes)
    setDefaultId(catalog.defaultId)
  }, [resolvedStore])

  useEffect(() => {
    void reload()
  }, [reload])

  // Un thème devenu invisible ou supprimé ne doit pas laisser le visiteur sur une palette
  // qui n'existe plus : on retombe sur le défaut.
  const currentId = useMemo(() => {
    if (selectedId && themes.some(theme => theme.id === selectedId)) return selectedId
    return defaultId
  }, [selectedId, themes, defaultId])

  const currentColors = useMemo(() => {
    const current = themes.find(theme => theme.id === currentId)
    return { ...basePalette, ...(current?.colors ?? {}) }
  }, [themes, currentId, basePalette])

  useEffect(() => {
    for (const [key, value] of Object.entries(currentColors)) {
      document.documentElement.style.setProperty(key, value)
    }
  }, [currentColors])

  const selectTheme = useCallback(
    (id: string) => {
      setSelectedId(id)
      if (typeof localStorage !== "undefined") localStorage.setItem(selectionKey, id)
    },
    [selectionKey]
  )

  const value = useMemo(
    () => ({
      themes,
      defaultId,
      currentId,
      currentColors,
      selectTheme,
      basePalette,
      store: resolvedStore,
      reload,
    }),
    [themes, defaultId, currentId, currentColors, selectTheme, basePalette, resolvedStore, reload]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider")
  return ctx
}
