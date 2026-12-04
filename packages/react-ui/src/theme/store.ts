import type { ThemeCatalog, ThemeDefinition, ThemeDraft } from "./types.js"

export type ThemeStore = {
  loadVisible(): Promise<ThemeCatalog>
  loadAll(): Promise<ThemeCatalog>
  create(draft: ThemeDraft): Promise<ThemeDefinition>
  update(id: string, draft: ThemeDraft): Promise<void>
  setDefault(id: string): Promise<void>
}

const CATALOG_KEY = "theme-catalog"

function emptyCatalog(): ThemeCatalog {
  return { themes: [], defaultId: null }
}

function newId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export function createLocalThemeStore(storageKey: string = CATALOG_KEY): ThemeStore {
  const read = (): ThemeCatalog => {
    if (typeof localStorage === "undefined") return emptyCatalog()
    try {
      const raw = localStorage.getItem(storageKey)
      return raw ? (JSON.parse(raw) as ThemeCatalog) : emptyCatalog()
    } catch {
      return emptyCatalog()
    }
  }

  const write = (catalog: ThemeCatalog) => {
    if (typeof localStorage === "undefined") return
    localStorage.setItem(storageKey, JSON.stringify(catalog))
  }

  return {
    async loadVisible() {
      const catalog = read()
      return { themes: catalog.themes.filter(theme => theme.visible), defaultId: catalog.defaultId }
    },
    async loadAll() {
      return read()
    },
    async create(draft) {
      const catalog = read()
      const theme: ThemeDefinition = { id: newId(), ...draft }
      catalog.themes.push(theme)
      if (!catalog.defaultId) catalog.defaultId = theme.id
      write(catalog)
      return theme
    },
    async update(id, draft) {
      const catalog = read()
      const index = catalog.themes.findIndex(theme => theme.id === id)
      if (index === -1) return
      catalog.themes[index] = { id, ...draft }
      write(catalog)
    },
    async setDefault(id) {
      const catalog = read()
      if (!catalog.themes.some(theme => theme.id === id)) return
      catalog.defaultId = id
      write(catalog)
    },
  }
}

async function readJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { credentials: "include", ...init })
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return (await res.json()) as T
}

async function send(url: string, method: string, body: unknown): Promise<Response> {
  const res = await fetch(url, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  return res
}

export function createHttpThemeStore(apiUrl: string): ThemeStore {
  const base = apiUrl.replace(/\/+$/, "")

  return {
    loadVisible: () => readJson<ThemeCatalog>(`${base}/themes`),
    loadAll: () => readJson<ThemeCatalog>(`${base}/themes/all`),
    async create(draft) {
      const res = await send(`${base}/themes`, "POST", draft)
      return (await res.json()) as ThemeDefinition
    },
    async update(id, draft) {
      await send(`${base}/themes/${encodeURIComponent(id)}`, "PUT", draft)
    },
    async setDefault(id) {
      await send(`${base}/themes/default`, "PUT", { id })
    },
  }
}
