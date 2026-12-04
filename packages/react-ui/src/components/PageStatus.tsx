import type { HTMLAttributes, ReactNode } from "react"
import { statusCss } from "../style/statusCss.js"
import { useStyle } from "../style/useStyle.js"

type PageStatusProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  icon?: ReactNode
  title?: ReactNode
  description?: ReactNode
  /** Buttons or links, e.g. a retry. */
  action?: ReactNode
}

/**
 * Loading, empty, error or success state, centered horizontally. Every slot is optional and
 * no text is provided by default. Pass `role="status"` (loading) or `role="alert"` (error).
 */
export function PageStatus({ icon, title, description, action, className, children, ...props }: PageStatusProps) {
  useStyle("status", statusCss)
  return (
    <div {...props} className={className ? `rui-status ${className}` : "rui-status"}>
      {icon !== undefined && <div className="rui-status-icon">{icon}</div>}
      {title !== undefined && <p className="rui-status-title">{title}</p>}
      {description !== undefined && <p className="rui-status-description">{description}</p>}
      {action !== undefined && <div className="rui-status-action">{action}</div>}
      {children}
    </div>
  )
}
