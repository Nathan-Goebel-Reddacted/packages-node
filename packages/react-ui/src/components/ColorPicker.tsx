import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { ChangeEvent, CSSProperties } from "react"
import { HexColorPicker } from "react-colorful"
import { isHexColor } from "../theme/clipboard.js"

type ColorPickerProps = {
  value: string
  onChange: (value: string) => void
  className?: string
  style?: CSSProperties
  ariaLabel?: string
}

const safe = (value: string) => (isHexColor(value) ? value : "#000000")

export default function ColorPicker({ value, onChange, className, style, ariaLabel }: ColorPickerProps) {
  const [open, setOpen] = useState(false)
  const [inputValue, setInputValue] = useState(value)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const [positioned, setPositioned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const swatchRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setInputValue(value)
  }, [value])

  useLayoutEffect(() => {
    if (!open || !popoverRef.current || !swatchRef.current) {
      setPositioned(false)
      return
    }
    const pr = popoverRef.current.getBoundingClientRect()
    const sr = swatchRef.current.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    const gap = 6

    const top = sr.bottom + gap + pr.height > vh ? Math.max(4, sr.top - pr.height - gap) : sr.bottom + gap
    const left = sr.left + pr.width > vw ? Math.max(4, vw - pr.width - 8) : sr.left

    setPos({ top, left })
    setPositioned(true)
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleMouseDown = (e: MouseEvent) => {
      if (!popoverRef.current?.contains(e.target as Node) && !swatchRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleMouseDown)
    return () => document.removeEventListener("mousedown", handleMouseDown)
  }, [open])

  const toggle = () => {
    if (!open) setInputValue(value)
    setOpen(o => !o)
  }

  const handleHexInput = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    const next = raw.startsWith("#") || raw === "" ? raw : `#${raw}`
    setInputValue(next)
    if (isHexColor(next)) onChange(next)
  }

  return (
    <div className={className} style={{ ...wrapperStyle, ...style }}>
      <button
        ref={swatchRef}
        type="button"
        style={{
          ...swatchStyle,
          background: safe(value),
          borderColor: hovered ? "var(--color-primary)" : "var(--color-border)",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={toggle}
        aria-label={ariaLabel ?? `Color: ${value}`}
      />
      {open && (
        <div
          ref={popoverRef}
          style={{
            ...popoverStyle,
            top: pos.top,
            left: pos.left,
            visibility: positioned ? "visible" : "hidden",
          }}
          onMouseDown={e => e.stopPropagation()}
        >
          <HexColorPicker color={safe(value)} onChange={onChange} />
          <input
            type="text"
            value={inputValue}
            onChange={handleHexInput}
            maxLength={7}
            spellCheck={false}
            style={hexInputStyle}
          />
        </div>
      )}
    </div>
  )
}

const wrapperStyle: CSSProperties = {
  position: "relative",
  display: "inline-flex",
}

const swatchStyle: CSSProperties = {
  width: "32px",
  height: "32px",
  borderRadius: "6px",
  border: "2px solid var(--color-border)",
  cursor: "pointer",
  padding: 0,
  flexShrink: 0,
  transition: "border-color 0.2s",
}

const popoverStyle: CSSProperties = {
  position: "fixed",
  zIndex: 9999,
  backgroundColor: "var(--color-surface)",
  border: "1px solid var(--color-border)",
  borderRadius: "8px",
  padding: "10px",
  boxShadow: "0 4px 20px color-mix(in srgb, var(--color-text) 25%, transparent)",
  display: "flex",
  flexDirection: "column",
  gap: "8px",
}

const hexInputStyle: CSSProperties = {
  width: "100%",
  background: "transparent",
  border: "1px solid var(--color-border)",
  borderRadius: "4px",
  color: "var(--color-text)",
  fontSize: "0.85rem",
  fontFamily: "monospace",
  padding: "4px 8px",
  boxSizing: "border-box",
  textAlign: "center",
}
