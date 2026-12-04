import { badgeCss, badgeVars } from "../style/badgeCss.js"
import { useStyle } from "../style/useStyle.js"
import type { BadgeProps } from "./Badge.js"

type TagProps = BadgeProps & {
  /** Shows a × button calling this. */
  onRemove?: () => void
  /** Accessible name of the × button. Defaults to `"Remove"`. */
  removeLabel?: string
}

export function Tag({
  variant = "solid",
  color = "--color-primary",
  size,
  onRemove,
  removeLabel = "Remove",
  className,
  style,
  children,
  ...props
}: TagProps) {
  useStyle("badge", badgeCss)
  return (
    <span
      {...props}
      className={className ? `rui-tag ${className}` : "rui-tag"}
      data-variant={variant}
      style={{ ...badgeVars(color, size), ...style }}
    >
      {children}
      {onRemove && (
        <button type="button" className="rui-tag-remove" aria-label={removeLabel} onClick={onRemove}>
          &times;
        </button>
      )}
    </span>
  )
}
