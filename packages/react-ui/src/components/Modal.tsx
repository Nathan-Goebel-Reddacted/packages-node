import { useCallback, useEffect, useRef, useState } from "react"
import type { CSSProperties, ReactNode } from "react"
import { createPortal } from "react-dom"
import { useEscapeKey, useFocusTrap, useOverlayStack, useScrollLock } from "@-reddacted-/react-hooks"
import { useStyle } from "../style/useStyle.js"

type Listener = (payload?: string) => void
const listeners = new Map<string, Set<Listener>>()

function on(event: string, cb: Listener) {
  if (!listeners.has(event)) listeners.set(event, new Set())
  listeners.get(event)!.add(cb)
  return () => listeners.get(event)!.delete(cb)
}

function emit(event: string, payload?: string) {
  listeners.get(event)?.forEach(cb => cb(payload))
}

export function openModal(id: string) {
  emit("modal:closeAll")
  emit("modal:open", id)
}

export function closeModal(id: string) {
  emit("modal:close", id)
}

type ModalProps = {
  id: string
  /** Controlled mode: the parent owns visibility and the bus is ignored. */
  open?: boolean
  /** Called instead of closeModal(id) when the parent owns visibility. */
  onClose?: () => void
  width?: string | number
  height?: string | number
  children: ReactNode
  /** Renders the framed header with a close button. Omit for a bare card. */
  title?: string
  footer?: ReactNode
  closeLabel?: string
  className?: string
  style?: CSSProperties
  preventClose?: boolean
  ariaLabelledBy?: string
  ariaDescribedBy?: string
}

export default function Modal({
  id,
  open,
  onClose,
  width,
  height,
  children,
  title,
  footer,
  closeLabel = "Close",
  className,
  style,
  preventClose = false,
  ariaLabelledBy,
  ariaDescribedBy,
}: ModalProps) {
  const [busOpen, setBusOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const portalTarget = useRef<HTMLElement | null>(null)

  const controlled = open !== undefined
  const isOpen = controlled ? open : busOpen
  const dismiss = onClose ?? (() => closeModal(id))
  // Gardée dans un ref : la fonction est recréée à chaque rendu et ne doit pas
  // relancer le verrou de défilement ni le placement du focus.
  const dismissRef = useRef(dismiss)
  dismissRef.current = dismiss

  useEffect(() => {
    if (controlled) return
    const setIsOpen = setBusOpen
    const offOpen = on("modal:open", (targetId?: string) => {
      if (targetId === id) setIsOpen(true)
    })
    const offClose = on("modal:close", (targetId?: string) => {
      if (targetId === id) setIsOpen(false)
    })
    const offCloseAll = on("modal:closeAll", () => setIsOpen(false))
    return () => {
      offOpen()
      offClose()
      offCloseAll()
    }
  }, [id, controlled])

  useEffect(() => {
    let el = document.getElementById("__modal-root__")
    if (!el) {
      el = document.createElement("div")
      el.id = "__modal-root__"
      document.body.appendChild(el)
    }
    portalTarget.current = el
  }, [])

  useStyle("modal", modalCss)
  const { isTop, zIndex } = useOverlayStack(isOpen)
  useScrollLock(isOpen)
  // Paused while a menu or drawer is open above: focus may leave the modal for it.
  useFocusTrap(contentRef, isOpen, !isTop)
  // Only the overlay on top of the stack closes on Escape.
  const onEscape = useCallback(() => dismissRef.current(), [])
  useEscapeKey(onEscape, isOpen && isTop && !preventClose)

  if (!isOpen || !portalTarget.current) return null

  const cardStyle: CSSProperties = {
    width: typeof width === "number" ? `${width}px` : (width ?? "min(540px, 95vw)"),
    height: typeof height === "number" ? `${height}px` : height,
    ...style,
  }

  const framed = title !== undefined || footer !== undefined

  return createPortal(
    <div
      className="rui-modal-scrim"
      style={{ zIndex }}
      onMouseDown={e => {
        if (!preventClose && e.target === e.currentTarget) dismissRef.current()
      }}
    >
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        tabIndex={-1}
        className={className ? `rui-modal ${className}` : "rui-modal"}
        data-framed={framed || undefined}
        style={cardStyle}
        onMouseDown={e => e.stopPropagation()}
      >
        {title !== undefined && (
          <div className="rui-modal-header">
            <span className="rui-modal-title">{title}</span>
            <button type="button" className="rui-modal-close" onClick={dismiss} aria-label={closeLabel}>
              &#10005;
            </button>
          </div>
        )}

        <div className="rui-modal-body">{children}</div>

        {footer && <div className="rui-modal-footer">{footer}</div>}
      </div>
    </div>,
    portalTarget.current
  )
}

// Every selector is wrapped in :where() so it has zero specificity:
// any class or style set by the consuming project wins without !important.
const modalCss = `
:where(.rui-modal-scrim) {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  -webkit-backdrop-filter: brightness(0.45) blur(2px);
  backdrop-filter: brightness(0.45) blur(2px);
  animation: rui-modal-fade 150ms ease-out;
}
:where(.rui-modal) {
  max-width: 95vw;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  outline: none;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  animation: rui-modal-pop 160ms ease-out;
}
:where(.rui-modal-header) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--color-border);
}
:where(.rui-modal-title) {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--color-text);
}
:where(.rui-modal-close) {
  border: none;
  border-radius: 4px;
  background: none;
  cursor: pointer;
  color: var(--color-text-muted);
  font-size: 0.95rem;
  line-height: 1;
}
:where(.rui-modal-close:hover) {
  color: var(--color-text);
}
:where(.rui-modal-close:focus-visible) {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
:where(.rui-modal-body) {
  flex: 1;
  overflow-y: auto;
}
:where(.rui-modal[data-framed] > .rui-modal-body) {
  padding: 1.25rem;
}
:where(.rui-modal-footer) {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--color-border);
}
@media (prefers-reduced-motion: reduce) {
  :where(.rui-modal-scrim, .rui-modal) {
    animation: none;
  }
}
@keyframes rui-modal-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes rui-modal-pop {
  from { opacity: 0; transform: translateY(4px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
`
