import type { CSSProperties, ReactNode } from "react"
import { resolveColor } from "../style/resolveColor.js"
import { useStyle } from "../style/useStyle.js"

/** One group's box: every message of the group, stacked. */
export type ToastBox = {
  group: string
  /** `"--color-x"` reads the theme variable; anything else is a raw CSS color. */
  color: string
  className?: string
  items: { id: number | string; content: ReactNode }[]
}

type PopupHostProps = {
  boxes: ToastBox[]
  /** Called with the group of the box whose × was clicked. */
  onDismiss: (group: string) => void
  closeLabel?: string
  /** Set on the `.rui-toasts` container. */
  className?: string
  style?: CSSProperties
}

export function PopupHost({ boxes, onDismiss, closeLabel = "Close", className, style }: PopupHostProps) {
  useStyle("toast", toastCss)
  if (boxes.length === 0) return null

  return (
    <div className={className ? `rui-toasts ${className}` : "rui-toasts"} style={style}>
      {boxes.map(box => (
        <div
          key={box.group}
          role="alert"
          aria-live="assertive"
          className={box.className ? `rui-toast ${box.className}` : "rui-toast"}
          data-group={box.group || undefined}
          style={{ "--rui-toast-color": resolveColor(box.color) } as CSSProperties}
        >
          <div className="rui-toast-body">
            {box.items.map(item => (
              <div key={item.id} className="rui-toast-message">
                {item.content}
              </div>
            ))}
          </div>
          <button type="button" className="rui-toast-close" aria-label={closeLabel} onClick={() => onDismiss(box.group)}>
            &times;
          </button>
        </div>
      ))}
    </div>
  )
}

// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
// Above the overlay stack (modals start at 1000) so errors stay visible over a modal.
const toastCss = `
:where(.rui-toasts) {
  position: fixed;
  top: 1rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2000;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: max-content;
  max-width: min(32rem, calc(100vw - 2rem));
}
:where(.rui-toast) {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem 0.75rem 0.75rem 1rem;
  border: 1px solid var(--rui-toast-color);
  border-radius: 8px;
  background-color: color-mix(in srgb, var(--rui-toast-color) 12%, var(--color-surface));
  box-shadow: 0 4px 16px color-mix(in srgb, var(--color-text) 15%, transparent);
}
:where(.rui-toast-body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
:where(.rui-toast-message) {
  font-size: 0.875rem;
  line-height: 1.4;
  color: var(--color-text);
}
:where(.rui-toast-close) {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  padding: 0;
  border: none;
  border-radius: 4px;
  background-color: transparent;
  color: var(--rui-toast-color);
  font-size: 1.125rem;
  line-height: 1;
  cursor: pointer;
}
:where(.rui-toast-close:hover) {
  background-color: color-mix(in srgb, var(--rui-toast-color) 12%, transparent);
}
:where(.rui-toast-close:focus-visible) {
  outline: 2px solid var(--rui-toast-color);
  outline-offset: 1px;
}
`
