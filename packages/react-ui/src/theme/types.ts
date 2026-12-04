export type ThemeColors = Record<string, string>

export type ThemeDefinition = {
  id: string
  name: string
  visible: boolean
  colors: ThemeColors
}

export type ThemeCatalog = {
  themes: ThemeDefinition[]
  defaultId: string | null
}

export type ThemeDraft = {
  name: string
  visible: boolean
  colors: ThemeColors
}
