import type { CSSProperties } from "react"
import { useTheme } from "./ThemeProvider.js"

type ThemeSelectProps = {
  ariaLabel?: string
  className?: string
  style?: CSSProperties
}

export function ThemeSelect({ ariaLabel = "Theme", className, style }: ThemeSelectProps) {
  const { themes, currentId, selectTheme } = useTheme()

  if (themes.length < 2) return null

  return (
    <select
      aria-label={ariaLabel}
      className={className}
      value={currentId ?? ""}
      onChange={event => selectTheme(event.target.value)}
      style={{ ...selectStyle, ...style }}
    >
      {themes.map(theme => (
        <option key={theme.id} value={theme.id}>
          {theme.name}
        </option>
      ))}
    </select>
  )
}

const selectStyle: CSSProperties = {
  padding: "0.3rem 0.5rem",
  borderRadius: "6px",
  border: "1px solid var(--color-border)",
  backgroundColor: "var(--color-bg)",
  color: "var(--color-text)",
  fontSize: "0.8125rem",
  cursor: "pointer",
}
