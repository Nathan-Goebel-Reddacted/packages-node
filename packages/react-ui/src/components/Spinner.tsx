import type { CSSProperties, HTMLAttributes } from "react"
import { resolveColor } from "../style/resolveColor.js"
import { loaderCss } from "../style/loaderCss.js"
import { toLength } from "../style/toLength.js"
import { useStyle } from "../style/useStyle.js"

type SpinnerProps = HTMLAttributes<HTMLSpanElement> & {
  /** Numbers are pixels. Defaults to `"1em"`. */
  size?: string | number
  /** Stroke width. Numbers are pixels. Defaults to `"0.15em"`. */
  thickness?: string | number
  /** `"--color-x"` reads the theme variable; anything else is a raw CSS color. Defaults to the text color. */
  color?: string
  /** Accessible name. Defaults to `"Loading"`. */
  label?: string
}

export function Spinner({ size, thickness, color, label = "Loading", className, style, ...props }: SpinnerProps) {
  useStyle("loader", loaderCss)
  return (
    <span
      role="status"
      aria-label={label}
      {...props}
      className={className ? `rui-spinner ${className}` : "rui-spinner"}
      style={
        {
          "--rui-spinner-size": toLength(size),
          "--rui-spinner-thickness": toLength(thickness),
          "--rui-spinner-color": color && resolveColor(color),
          ...style,
        } as CSSProperties
      }
    />
  )
}
