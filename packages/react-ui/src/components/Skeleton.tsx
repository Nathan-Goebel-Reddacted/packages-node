import type { CSSProperties, HTMLAttributes } from "react"
import { resolveColor } from "../style/resolveColor.js"
import { loaderCss } from "../style/loaderCss.js"
import { toLength } from "../style/toLength.js"
import { useStyle } from "../style/useStyle.js"

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  /** Numbers are pixels. Defaults to `"100%"`. */
  width?: string | number
  /** Numbers are pixels. Defaults to `"1em"`. */
  height?: string | number
  /** `"--color-x"` reads the theme variable; anything else is a raw CSS color. Defaults to `--color-border`. */
  color?: string
}

/** Decorative placeholder: its shape (size, radius) is up to the project. */
export function Skeleton({ width = "100%", height = "1em", color, className, style, ...props }: SkeletonProps) {
  useStyle("loader", loaderCss)
  return (
    <div
      aria-hidden="true"
      {...props}
      className={className ? `rui-skeleton ${className}` : "rui-skeleton"}
      style={
        {
          width: toLength(width),
          height: toLength(height),
          "--rui-skeleton-color": color && resolveColor(color),
          ...style,
        } as CSSProperties
      }
    />
  )
}
