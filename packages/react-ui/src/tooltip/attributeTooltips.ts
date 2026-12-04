import { TooltipEngine } from "./tooltipEngine.js"
import type { TooltipPlacement } from "./tooltipEngine.js"

const SELECTOR = "[data-rui-tooltip]"
const DELAY = 300

function tooltipTarget(target: EventTarget | null): HTMLElement | null {
  return target instanceof Element ? target.closest<HTMLElement>(SELECTOR) : null
}

function toggleDescribedBy(el: HTMLElement, id: string, add: boolean) {
  const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(token => token && token !== id)
  if (add) ids.push(id)
  if (ids.length > 0) el.setAttribute("aria-describedby", ids.join(" "))
  else el.removeAttribute("aria-describedby")
}

/**
 * Page-wide delegated listeners: any element with `data-rui-tooltip="text"` (optionally
 * `data-rui-tooltip-placement`) gets a tooltip, including elements added later.
 * Returns the uninstall function.
 */
export function installAttributeTooltips(): () => void {
  const engine = new TooltipEngine((open, anchor) => toggleDescribedBy(anchor, engine.id, open))

  const prepare = (el: HTMLElement) => {
    engine.content.textContent = el.dataset.ruiTooltip ?? ""
    engine.setLook({ placement: (el.dataset.ruiTooltipPlacement as TooltipPlacement | undefined) ?? "top" })
  }

  const onPointerOver = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    const el = tooltipTarget(event.target)
    if (!el || el === engine.anchor) return
    engine.scheduleShow(el, DELAY, () => prepare(el))
  }

  const onPointerOut = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    const el = tooltipTarget(event.target)
    if (el && !el.contains(event.relatedTarget as Node | null)) engine.hide()
  }

  const onFocusIn = (event: FocusEvent) => {
    const el = tooltipTarget(event.target)
    if (!el) return
    prepare(el)
    engine.show(el)
  }

  const onFocusOut = (event: FocusEvent) => {
    const el = tooltipTarget(event.target)
    if (el && !el.contains(event.relatedTarget as Node | null)) engine.hide()
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return
    const el = tooltipTarget(event.target)
    if (!el) return
    prepare(el)
    engine.showForTouch(el)
  }

  document.addEventListener("pointerover", onPointerOver)
  document.addEventListener("pointerout", onPointerOut)
  document.addEventListener("focusin", onFocusIn)
  document.addEventListener("focusout", onFocusOut)
  document.addEventListener("pointerdown", onPointerDown)

  return () => {
    document.removeEventListener("pointerover", onPointerOver)
    document.removeEventListener("pointerout", onPointerOut)
    document.removeEventListener("focusin", onFocusIn)
    document.removeEventListener("focusout", onFocusOut)
    document.removeEventListener("pointerdown", onPointerDown)
    engine.hide()
  }
}
