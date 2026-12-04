import { useEffect, useState } from "react"
import type { CSSProperties } from "react"
import { Button } from "./Button.js"
import type { ThemeColorVar } from "./Button.js"

type Props = {
  onConfirm: () => void
  label?: string
  confirmLabel?: string
  /** Theme variable used by the button, as for `Button`. Defaults to `"--color-primary"`. */
  color?: ThemeColorVar
  className?: string
  style?: CSSProperties
  /** Delay in ms before the confirm state auto-resets (default: 10000) */
  resetDelay?: number
}

export default function ConfirmDeleteButton({
  onConfirm,
  label = "Delete",
  confirmLabel = "Are you sure?",
  color = "--color-primary",
  className,
  style,
  resetDelay = 10_000,
}: Props) {
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!confirming) return
    const timer = setTimeout(() => setConfirming(false), resetDelay)
    return () => clearTimeout(timer)
  }, [confirming, resetDelay])

  const handleClick = () => {
    if (!confirming) {
      setConfirming(true)
      return
    }
    onConfirm()
  }

  return (
    <Button
      variant="outline"
      color={color}
      onClick={handleClick}
      className={className}
      style={confirming ? { ...confirmingStyle, ...style } : style}
    >
      {confirming ? confirmLabel : label}
    </Button>
  )
}

// Soft tint of the button color, read from the variable Button sets.
const confirmingStyle: CSSProperties = {
  backgroundColor: "color-mix(in srgb, var(--rui-btn-color) 12%, transparent)",
}
