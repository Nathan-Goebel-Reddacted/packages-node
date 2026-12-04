import type { HTMLAttributes } from "react"
import { badgeCss, badgeVars } from "../style/badgeCss.js"
import { useStyle } from "../style/useStyle.js"

export type BadgeVariant = "solid" | "outline" | "soft"

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** Defaults to `"solid"`. */
  variant?: BadgeVariant
  /**
   * `"--color-x"` reads the theme variable (text on solid reads `--color-on-x`, falling back
   * to `--color-bg`); anything else is a raw CSS color. Defaults to `"--color-primary"`.
   */
  color?: string
  /** Font size; padding and radius follow. Numbers are pixels. Defaults to `"0.75em"`. */
  size?: string | number
}

export function Badge({ variant = "solid", color = "--color-primary", size, className, style, ...props }: BadgeProps) {
  useStyle("badge", badgeCss)
  return (
    <span
      {...props}
      className={className ? `rui-badge ${className}` : "rui-badge"}
      data-variant={variant}
      style={{ ...badgeVars(color, size), ...style }}
    />
  )
}
