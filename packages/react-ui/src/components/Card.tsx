import type { CSSProperties, HTMLAttributes } from "react"
import { cardCss } from "../style/cardCss.js"
import { resolveColor } from "../style/resolveColor.js"
import { toLength } from "../style/toLength.js"
import { useStyle } from "../style/useStyle.js"

type CardProps = HTMLAttributes<HTMLDivElement> & {
  /** Colors: `"--color-x"` reads the theme variable; anything else is a raw CSS value. */
  bg?: string
  border?: string
  /** Any `box-shadow` value, or a theme variable holding one. */
  shadow?: string
  /** Numbers are pixels. */
  padding?: string | number
  radius?: string | number
  /** Focus ring color when interactive. Defaults to `--color-primary`. */
  accent?: string
  /**
   * Hover and focus states, pointer cursor, and `tabIndex={0}` unless set. Keyboard
   * activation stays with the project: prefer `<a className="rui-card">` or `<button>`.
   */
  interactive?: boolean
}

export function Card({
  bg,
  border,
  shadow,
  padding,
  radius,
  accent,
  interactive = false,
  className,
  style,
  tabIndex,
  ...props
}: CardProps) {
  useStyle("card", cardCss)
  return (
    <div
      {...props}
      className={className ? `rui-card ${className}` : "rui-card"}
      data-interactive={interactive || undefined}
      tabIndex={tabIndex ?? (interactive ? 0 : undefined)}
      style={
        {
          "--rui-card-bg": bg && resolveColor(bg),
          "--rui-card-border": border && resolveColor(border),
          "--rui-card-shadow": shadow && resolveColor(shadow),
          "--rui-card-padding": toLength(padding),
          "--rui-card-radius": toLength(radius),
          "--rui-card-accent": accent && resolveColor(accent),
          ...style,
        } as CSSProperties
      }
    />
  )
}
