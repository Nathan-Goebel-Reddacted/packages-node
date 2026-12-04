import { arrow, autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom"
import type { Placement } from "@floating-ui/dom"
import { resolveColor } from "../style/resolveColor.js"
import { toLength } from "../style/toLength.js"

export type TooltipPlacement = Placement

export type TooltipLook = {
  placement?: TooltipPlacement
  /** Background and arrow. `"--color-x"` reads the theme variable; anything else is a raw CSS color. */
  color?: string
  textColor?: string
  maxWidth?: string | number
}

const TOUCH_HIDE_DELAY = 1500
const STATIC_SIDE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const

let nextId = 0

/**
 * One tooltip bubble (a detached DOM element, appended to the body while open) with its
 * timers, positioning and dismissal. Shared by the Tooltip component and the
 * `data-rui-tooltip` attribute mode so both behave the same.
 */
export class TooltipEngine {
  readonly id = `rui-tooltip-${nextId++}`
  readonly bubble = document.createElement("div")
  /** Where the content goes: text in attribute mode, a portal for the component. */
  readonly content = document.createElement("div")
  private readonly arrowEl = document.createElement("div")
  private placement: TooltipPlacement = "top"
  private anchorEl: HTMLElement | null = null
  private showTimer: ReturnType<typeof setTimeout> | undefined
  private hideTimer: ReturnType<typeof setTimeout> | undefined
  private stopAutoUpdate: (() => void) | undefined

  constructor(private readonly onOpenChange?: (open: boolean, anchor: HTMLElement) => void) {
    this.bubble.id = this.id
    this.bubble.className = "rui-tooltip"
    this.bubble.setAttribute("role", "tooltip")
    // Never interactive, whatever the content.
    this.bubble.inert = true
    this.arrowEl.className = "rui-tooltip-arrow"
    this.bubble.append(this.content, this.arrowEl)
  }

  get anchor(): HTMLElement | null {
    return this.anchorEl
  }

  setLook({ placement = "top", color, textColor, maxWidth }: TooltipLook): void {
    this.placement = placement
    const style = this.bubble.style
    style.setProperty("--rui-tooltip-bg", color ? resolveColor(color) : null)
    style.setProperty("--rui-tooltip-color", textColor ? resolveColor(textColor) : null)
    style.setProperty("--rui-tooltip-max-width", maxWidth === undefined ? null : toLength(maxWidth))
    if (this.anchorEl) void this.position()
  }

  /** Opens on `anchor` after `delay` ms (right away when 0). */
  scheduleShow(anchor: HTMLElement, delay: number, beforeShow?: () => void): void {
    if (this.anchorEl === anchor) return
    this.clearTimers()
    const open = () => {
      beforeShow?.()
      this.show(anchor)
    }
    if (delay <= 0) open()
    else this.showTimer = setTimeout(open, delay)
  }

  /** Opens on a touch, closing by itself shortly after. */
  showForTouch(anchor: HTMLElement): void {
    this.show(anchor)
    this.hideTimer = setTimeout(() => this.hide(), TOUCH_HIDE_DELAY)
  }

  show(anchor: HTMLElement): void {
    // Already open there: keep a pending touch auto-hide (a touch also focuses the anchor).
    if (this.anchorEl === anchor) return
    this.hide()

    this.anchorEl = anchor
    document.body.append(this.bubble)
    this.stopAutoUpdate = autoUpdate(anchor, this.bubble, () => void this.position())
    document.addEventListener("keydown", this.onKeyDown, true)
    document.addEventListener("pointerdown", this.onPointerDown, true)
    this.onOpenChange?.(true, anchor)
  }

  hide(): void {
    this.clearTimers()
    const anchor = this.anchorEl
    if (!anchor) return

    this.anchorEl = null
    this.stopAutoUpdate?.()
    this.stopAutoUpdate = undefined
    this.bubble.remove()
    delete this.bubble.dataset.placement
    document.removeEventListener("keydown", this.onKeyDown, true)
    document.removeEventListener("pointerdown", this.onPointerDown, true)
    this.onOpenChange?.(false, anchor)
  }

  private clearTimers() {
    clearTimeout(this.showTimer)
    clearTimeout(this.hideTimer)
  }

  // Capture phase: Escape closes the tooltip only, not the modal or menu it sits in.
  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return
    event.stopPropagation()
    this.hide()
  }

  // Touching (or clicking) anywhere else closes the bubble.
  private readonly onPointerDown = (event: PointerEvent) => {
    if (!this.anchorEl?.contains(event.target as Node)) this.hide()
  }

  private async position() {
    const anchor = this.anchorEl
    if (!anchor) return
    const { x, y, placement, middlewareData } = await computePosition(anchor, this.bubble, {
      strategy: "fixed",
      placement: this.placement,
      middleware: [offset(8), flip(), shift({ padding: 8 }), arrow({ element: this.arrowEl, padding: 6 })],
    })
    // Closed or moved to another anchor while computing.
    if (this.anchorEl !== anchor) return

    this.bubble.style.left = `${x}px`
    this.bubble.style.top = `${y}px`
    this.bubble.dataset.placement = placement

    const side = placement.split("-")[0] as keyof typeof STATIC_SIDE
    const arrowData = middlewareData.arrow
    Object.assign(this.arrowEl.style, {
      left: arrowData?.x != null ? `${arrowData.x}px` : "",
      top: arrowData?.y != null ? `${arrowData.y}px` : "",
      right: "",
      bottom: "",
      [STATIC_SIDE[side]]: "-4px",
    })
  }
}
