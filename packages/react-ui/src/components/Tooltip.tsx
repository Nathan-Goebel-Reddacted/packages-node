import { Children, cloneElement, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import type { FocusEvent, HTMLAttributes, PointerEvent, ReactElement, ReactNode, Ref } from "react"
import { createPortal } from "react-dom"
import { tooltipCss } from "../style/tooltipCss.js"
import { useStyle } from "../style/useStyle.js"
import { TooltipEngine } from "../tooltip/tooltipEngine.js"
import type { TooltipPlacement } from "../tooltip/tooltipEngine.js"
import { assignRef, getElementRef } from "../utils/childRef.js"
import { isDev } from "../utils/isDev.js"

const INTERACTIVE = "a[href], button, input, select, textarea, [tabindex]"

type ChildProps = HTMLAttributes<HTMLElement>
type ChildElement = ReactElement<ChildProps>

type TooltipProps = {
  /** Not interactive: the bubble never receives pointer events or focus. */
  content: ReactNode
  /** Flips and shifts by itself when there is no room. Defaults to `"top"`. */
  placement?: TooltipPlacement
  /** Hover delay in ms before opening; keyboard focus opens right away. Defaults to 300. */
  delay?: number
  /** Background. `"--color-x"` reads the theme variable; anything else is a raw CSS color. Defaults to `--color-text`. */
  color?: string
  /** Defaults to `--color-bg`. */
  textColor?: string
  /** Numbers are pixels. Defaults to 240. */
  maxWidth?: string | number
  disabled?: boolean
  /** A single element that accepts a ref (DOM element or forwardRef component). */
  children: ReactElement
}

export function Tooltip({
  content,
  placement = "top",
  delay = 300,
  color,
  textColor,
  maxWidth,
  disabled = false,
  children,
}: TooltipProps) {
  useStyle("tooltip", tooltipCss)
  const [open, setOpen] = useState(false)
  const [engine] = useState(() => new TooltipEngine(setOpen))
  const anchorRef = useRef<HTMLElement | null>(null)

  const child = Children.only(children) as ChildElement
  const childProps = child.props
  const childRef = getElementRef<HTMLElement>(child)

  const setAnchor = useCallback(
    (node: HTMLElement | null) => {
      anchorRef.current = node
      assignRef(childRef, node)
    },
    [childRef]
  )

  useLayoutEffect(() => {
    engine.setLook({ placement, color, textColor, maxWidth })
  }, [engine, placement, color, textColor, maxWidth])

  useEffect(() => {
    if (disabled) engine.hide()
  }, [engine, disabled])

  useEffect(() => () => engine.hide(), [engine])

  useEffect(() => {
    if (isDev() && !anchorRef.current) {
      console.warn("Tooltip: the child did not receive the ref (use a DOM element or a forwardRef component).")
    }
  }, [])

  useEffect(() => {
    if (open && isDev() && engine.content.querySelector(INTERACTIVE)) {
      console.warn("Tooltip: the content holds an interactive element, which can never be reached.")
    }
  }, [engine, open, content])

  const onPointerEnter = (event: PointerEvent<HTMLElement>) => {
    childProps.onPointerEnter?.(event)
    if (!disabled && event.pointerType !== "touch") engine.scheduleShow(event.currentTarget, delay)
  }
  const onPointerLeave = (event: PointerEvent<HTMLElement>) => {
    childProps.onPointerLeave?.(event)
    if (event.pointerType !== "touch") engine.hide()
  }
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    childProps.onPointerDown?.(event)
    if (!disabled && event.pointerType === "touch") engine.showForTouch(event.currentTarget)
  }
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    childProps.onFocus?.(event)
    if (!disabled) engine.show(event.currentTarget)
  }
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    childProps.onBlur?.(event)
    engine.hide()
  }

  const describedBy = open
    ? [childProps["aria-describedby"], engine.id].filter(Boolean).join(" ")
    : childProps["aria-describedby"]

  return (
    <>
      {cloneElement(child, {
        ref: setAnchor,
        "aria-describedby": describedBy,
        onPointerEnter,
        onPointerLeave,
        onPointerDown,
        onFocus,
        onBlur,
      } as ChildProps & { ref: Ref<HTMLElement> })}
      {createPortal(content, engine.content)}
    </>
  )
}
