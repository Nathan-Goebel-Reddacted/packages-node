import type { CSSProperties } from "react"
import ColorPicker from "./ColorPicker.js"
import { Button } from "./Button.js"
import { randomHex } from "../theme/clipboard.js"

type ColorFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  randomLabel?: string
}

export function ColorField({ label, value, onChange, randomLabel = "Random color" }: ColorFieldProps) {
  return (
    <div style={rowStyle}>
      <label style={labelStyle}>{label}</label>
      <div style={controlsStyle}>
        <code style={hexStyle}>{value}</code>
        <ColorPicker value={value} onChange={onChange} ariaLabel={label} />
        <Button
          variant="ghost"
          color="--color-text-muted"
          onClick={() => onChange(randomHex())}
          style={randomBtnStyle}
          title={randomLabel}
        >
          &#8635;
        </Button>
      </div>
    </div>
  )
}

const rowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "1rem",
  padding: "0.5rem 0",
  borderBottom: "1px solid var(--color-border)",
}

const labelStyle: CSSProperties = {
  fontSize: "0.875rem",
  color: "var(--color-text)",
  minWidth: "140px",
}

const controlsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
}

const hexStyle: CSSProperties = {
  fontSize: "0.8125rem",
  fontFamily: "monospace",
  color: "var(--color-text-muted)",
}

const randomBtnStyle: CSSProperties = {
  fontSize: "1rem",
  padding: "0.375rem 0.5rem",
}
