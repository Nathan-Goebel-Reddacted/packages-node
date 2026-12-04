import type { CSSProperties, HTMLAttributes } from "react"
import { stackCss } from "../style/stackCss.js"
import { toLength } from "../style/toLength.js"
import { useStyle } from "../style/useStyle.js"

type StackProps = HTMLAttributes<HTMLDivElement> & {
  /** Defaults to `"column"`. */
  direction?: "row" | "column" | "row-reverse" | "column-reverse"
  /** Numbers are pixels. Defaults to `"0.75rem"`. */
  gap?: string | number
  align?: CSSProperties["alignItems"]
  justify?: CSSProperties["justifyContent"]
  wrap?: boolean
}

export function Stack({ direction, gap, align, justify, wrap, className, style, ...props }: StackProps) {
  useStyle("stack", stackCss)
  return (
    <div
      {...props}
      className={className ? `rui-stack ${className}` : "rui-stack"}
      style={
        {
          "--rui-stack-direction": direction,
          "--rui-stack-gap": toLength(gap),
          "--rui-stack-align": align,
          "--rui-stack-justify": justify,
          "--rui-stack-wrap": wrap === undefined ? undefined : wrap ? "wrap" : "nowrap",
          ...style,
        } as CSSProperties
      }
    />
  )
}
