import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import type {
  CSSProperties,
  HTMLAttributes,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactElement,
  ReactNode,
  Ref,
} from "react"
import { createPortal } from "react-dom"
import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom"
import { useEscapeKey, useOverlayStack } from "@-reddacted-/react-hooks"
import { menuCss } from "../style/menuCss.js"
import { resolveColor } from "../style/resolveColor.js"
import { toLength } from "../style/toLength.js"
import { useStyle } from "../style/useStyle.js"
import type { TooltipPlacement } from "../tooltip/tooltipEngine.js"
import { assignRef, getElementRef } from "../utils/childRef.js"

type FocusIntent = "first" | "last" | "none"

type MenuContextValue = {
  open: boolean
  setOpen: (open: boolean, options?: { focus?: FocusIntent; returnFocus?: boolean }) => void
  focusIntent: { current: FocusIntent }
  triggerRef: { current: HTMLElement | null }
  contentRef: { current: HTMLDivElement | null }
  menuId: string
  triggerId: string
  trigger: "click" | "hover"
  placement: TooltipPlacement
  color: string
  scheduleClose: () => void
  cancelClose: () => void
}

const MenuContext = createContext<MenuContextValue | null>(null)

function useMenuContext(part: string): MenuContextValue {
  const ctx = useContext(MenuContext)
  if (!ctx) throw new Error(`DropdownMenu.${part} must be used within DropdownMenu`)
  return ctx
}

const ITEM_SELECTOR = '[role^="menuitem"]:not([aria-disabled="true"])'
const TYPEAHEAD_RESET = 500

function menuItems(content: HTMLElement | null): HTMLElement[] {
  return content ? Array.from(content.querySelectorAll<HTMLElement>(ITEM_SELECTOR)) : []
}

function focusItem(content: HTMLElement | null, intent: FocusIntent) {
  const items = menuItems(content)
  if (intent === "first") items[0]?.focus()
  else if (intent === "last") items[items.length - 1]?.focus()
}

type DropdownMenuProps = {
  /** Defaults to `"click"`. On touch, `"hover"` behaves like `"click"`. */
  trigger?: "click" | "hover"
  /** Flips and shifts by itself when there is no room. Defaults to `"bottom-start"`. */
  placement?: TooltipPlacement
  /** Controlled mode. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Delay in ms before closing once the pointer left both trigger and menu (`hover`). Defaults to 200. */
  closeDelay?: number
  /** Hovered / focused item tint and indicators. `"--color-x"` reads the theme variable. Defaults to `"--color-primary"`. */
  color?: string
  children: ReactNode
}

export function DropdownMenu({
  trigger = "click",
  placement = "bottom-start",
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  closeDelay = 200,
  color = "--color-primary",
  children,
}: DropdownMenuProps) {
  useStyle("menu", menuCss)
  const baseId = useId()
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const controlled = controlledOpen !== undefined
  const open = controlled ? controlledOpen : uncontrolledOpen

  const triggerRef = useRef<HTMLElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const focusIntent = useRef<FocusIntent>("none")
  const closeTimer = useRef<ReturnType<typeof setTimeout>>()

  const onOpenChangeRef = useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange
  const openRef = useRef(open)
  openRef.current = open

  const setOpen = useCallback(
    (next: boolean, options: { focus?: FocusIntent; returnFocus?: boolean } = {}) => {
      clearTimeout(closeTimer.current)
      if (next) focusIntent.current = options.focus ?? "none"
      if (!next && options.returnFocus) triggerRef.current?.focus()
      if (next === openRef.current) {
        // Already open: still honour a keyboard request to move into the menu.
        if (next) focusItem(contentRef.current, focusIntent.current)
        return
      }
      if (!controlled) setUncontrolledOpen(next)
      onOpenChangeRef.current?.(next)
    },
    [controlled]
  )

  const cancelClose = useCallback(() => clearTimeout(closeTimer.current), [])
  const scheduleClose = useCallback(() => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), closeDelay)
  }, [setOpen, closeDelay])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  const value: MenuContextValue = {
    open,
    setOpen,
    focusIntent,
    triggerRef,
    contentRef,
    menuId: `${baseId}-menu`,
    triggerId: `${baseId}-trigger`,
    trigger,
    placement,
    color,
    scheduleClose,
    cancelClose,
  }

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>
}

type ChildProps = HTMLAttributes<HTMLElement>

/** Wraps one element of the project (e.g. a Button), which must accept a ref. */
function Trigger({ children }: { children: ReactElement }) {
  const ctx = useMenuContext("Trigger")
  const child = Children.only(children) as ReactElement<ChildProps>
  const childProps = child.props
  const childRef = getElementRef<HTMLElement>(child)
  const lastPointerType = useRef("mouse")

  const setRef = useCallback(
    (node: HTMLElement | null) => {
      ctx.triggerRef.current = node
      assignRef(childRef, node)
    },
    [ctx.triggerRef, childRef]
  )

  const hoverMode = ctx.trigger === "hover"

  return cloneElement(child, {
    ref: setRef,
    id: childProps.id ?? ctx.triggerId,
    "aria-haspopup": "menu",
    "aria-expanded": ctx.open,
    "aria-controls": ctx.open ? ctx.menuId : undefined,
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerDown?.(event)
      lastPointerType.current = event.pointerType
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      childProps.onClick?.(event)
      if (event.defaultPrevented) return
      // Hover mode on a mouse: the pointer already opened it, a click keeps it open.
      if (hoverMode && lastPointerType.current !== "touch") ctx.setOpen(true)
      else ctx.setOpen(!ctx.open, { focus: "first" })
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      childProps.onKeyDown?.(event)
      if (event.defaultPrevented) return
      // A button turns Enter / Space into a click (handled above); other elements need it here.
      const activates = (event.key === "Enter" || event.key === " ") && event.currentTarget.tagName !== "BUTTON"
      if (event.key === "ArrowDown" || activates) {
        event.preventDefault()
        ctx.setOpen(true, { focus: "first" })
      } else if (event.key === "ArrowUp") {
        event.preventDefault()
        ctx.setOpen(true, { focus: "last" })
      }
    },
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerEnter?.(event)
      if (hoverMode && event.pointerType !== "touch") ctx.setOpen(true)
    },
    onPointerLeave: (event: PointerEvent<HTMLElement>) => {
      childProps.onPointerLeave?.(event)
      if (hoverMode && event.pointerType !== "touch") ctx.scheduleClose()
    },
  } as ChildProps & { ref: Ref<HTMLElement> })
}

type ContentProps = HTMLAttributes<HTMLDivElement> & {
  /** Numbers are pixels. Defaults to the trigger's width. */
  minWidth?: string | number
}

function Content({ minWidth, className, style, onKeyDown, children, ...props }: ContentProps) {
  const ctx = useMenuContext("Content")
  const { open, setOpen, contentRef, triggerRef } = ctx
  const { isTop, zIndex } = useOverlayStack(open)
  const [triggerWidth, setTriggerWidth] = useState<number>()
  const typeahead = useRef({ text: "", timer: undefined as ReturnType<typeof setTimeout> | undefined })

  const closeAndReturn = useCallback(() => setOpen(false, { returnFocus: true }), [setOpen])
  useEscapeKey(closeAndReturn, open && isTop)

  // Position, then move the focus in as asked by the opening gesture.
  useLayoutEffect(() => {
    const trigger = triggerRef.current
    const content = contentRef.current
    if (!open || !trigger || !content) return
    setTriggerWidth(trigger.offsetWidth)
    focusItem(content, ctx.focusIntent.current)

    return autoUpdate(trigger, content, () => {
      void computePosition(trigger, content, {
        strategy: "fixed",
        placement: ctx.placement,
        middleware: [offset(4), flip(), shift({ padding: 8 })],
      }).then(({ x, y, placement }) => {
        content.style.left = `${x}px`
        content.style.top = `${y}px`
        content.dataset.placement = placement
      })
    })
  }, [open, triggerRef, contentRef, ctx.focusIntent, ctx.placement])

  // Pressing outside the menu and its trigger closes it, leaving the focus where it goes.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node
      if (!contentRef.current?.contains(target) && !triggerRef.current?.contains(target)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [open, setOpen, contentRef, triggerRef])

  useEffect(() => () => clearTimeout(typeahead.current.timer), [])

  if (!open) return null

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const items = menuItems(contentRef.current)
    const index = items.indexOf(document.activeElement as HTMLElement)
    const move = (next: number) => {
      event.preventDefault()
      items[next]?.focus()
    }

    switch (event.key) {
      case "ArrowDown":
        return move(index === -1 ? 0 : (index + 1) % items.length)
      case "ArrowUp":
        return move(index <= 0 ? items.length - 1 : index - 1)
      case "Home":
        return move(0)
      case "End":
        return move(items.length - 1)
      case "Tab":
        event.preventDefault()
        return closeAndReturn()
      case "Enter":
      case " ":
        if (index !== -1) {
          event.preventDefault()
          items[index].click()
        }
        return
    }

    // Typeahead: jump to the next item starting with the typed letters.
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
    const state = typeahead.current
    clearTimeout(state.timer)
    state.text += event.key.toLowerCase()
    state.timer = setTimeout(() => (state.text = ""), TYPEAHEAD_RESET)
    const ordered = [...items.slice(index + 1), ...items.slice(0, index + 1)]
    const match = ordered.find(item =>
      (item.dataset.textValue ?? item.textContent ?? "").trim().toLowerCase().startsWith(state.text)
    )
    match?.focus()
  }

  const hoverMode = ctx.trigger === "hover"

  return createPortal(
    <div
      role="menu"
      id={ctx.menuId}
      aria-labelledby={triggerRef.current?.id}
      tabIndex={-1}
      {...props}
      ref={contentRef}
      className={className ? `rui-menu ${className}` : "rui-menu"}
      style={
        {
          zIndex,
          minWidth: toLength(minWidth) ?? triggerWidth,
          "--rui-menu-accent": resolveColor(ctx.color),
          ...style,
        } as CSSProperties
      }
      onKeyDown={handleKeyDown}
      onPointerEnter={hoverMode ? ctx.cancelClose : undefined}
      onPointerLeave={hoverMode ? ctx.scheduleClose : undefined}
    >
      {children}
    </div>,
    document.body
  )
}

type ItemBaseProps = {
  disabled?: boolean
  /** Defaults to true. */
  closeOnSelect?: boolean
  /** Text used by typeahead when the content is not plain text. */
  textValue?: string
}

/** Shared behaviour of every item: role, focus on hover, activation, closing. */
function useItemProps(
  role: "menuitem" | "menuitemcheckbox" | "menuitemradio",
  { disabled = false, closeOnSelect = true, textValue }: ItemBaseProps,
  onActivate: (event: MouseEvent<HTMLElement>) => void,
  checked?: boolean
) {
  const ctx = useMenuContext("Item")
  return {
    role,
    tabIndex: -1,
    "aria-disabled": disabled || undefined,
    "aria-checked": checked,
    "data-text-value": textValue,
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!disabled && document.activeElement !== event.currentTarget) event.currentTarget.focus()
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      if (disabled) {
        event.preventDefault()
        return
      }
      onActivate(event)
      if (closeOnSelect && !event.defaultPrevented) ctx.setOpen(false, { returnFocus: true })
    },
  }
}

type ItemProps = ItemBaseProps &
  Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> & {
    /** Call `event.preventDefault()` to keep the menu open. */
    onSelect?: (event: MouseEvent<HTMLElement>) => void
    /** Renders the single child (a link, a router Link…) as the item. */
    asChild?: boolean
  }

function Item({ disabled, closeOnSelect, textValue, onSelect, asChild, className, children, ...props }: ItemProps) {
  const itemProps = useItemProps("menuitem", { disabled, closeOnSelect, textValue }, event => onSelect?.(event))

  if (asChild && isValidElement<ChildProps>(children)) {
    const childProps = children.props
    return cloneElement(children, {
      ...itemProps,
      className: [childProps.className, "rui-menu-item", className].filter(Boolean).join(" "),
      onClick: (event: MouseEvent<HTMLElement>) => {
        childProps.onClick?.(event)
        itemProps.onClick(event)
      },
    } as ChildProps)
  }

  return (
    <div {...props} {...itemProps} className={className ? `rui-menu-item ${className}` : "rui-menu-item"}>
      {children}
    </div>
  )
}

type CheckboxItemProps = ItemBaseProps &
  HTMLAttributes<HTMLDivElement> & {
    checked: boolean
    onCheckedChange: (checked: boolean) => void
  }

function CheckboxItem({
  disabled,
  closeOnSelect,
  textValue,
  checked,
  onCheckedChange,
  className,
  children,
  ...props
}: CheckboxItemProps) {
  const itemProps = useItemProps(
    "menuitemcheckbox",
    { disabled, closeOnSelect, textValue },
    () => onCheckedChange(!checked),
    checked
  )
  return (
    <div {...props} {...itemProps} className={className ? `rui-menu-item ${className}` : "rui-menu-item"}>
      <span className="rui-menu-indicator" aria-hidden="true">
        {checked ? "✓" : ""}
      </span>
      {children}
    </div>
  )
}

type RadioGroupContextValue = { value: string | undefined; onValueChange: (value: string) => void }
const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

type RadioGroupProps = HTMLAttributes<HTMLDivElement> & {
  value: string | undefined
  onValueChange: (value: string) => void
}

function RadioGroup({ value, onValueChange, ...props }: RadioGroupProps) {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <div role="group" {...props} />
    </RadioGroupContext.Provider>
  )
}

type RadioItemProps = ItemBaseProps & HTMLAttributes<HTMLDivElement> & { value: string }

function RadioItem({ value, disabled, closeOnSelect, textValue, className, children, ...props }: RadioItemProps) {
  const group = useContext(RadioGroupContext)
  if (!group) throw new Error("DropdownMenu.RadioItem must be used within DropdownMenu.RadioGroup")
  const checked = group.value === value
  const itemProps = useItemProps(
    "menuitemradio",
    { disabled, closeOnSelect, textValue },
    () => group.onValueChange(value),
    checked
  )
  return (
    <div {...props} {...itemProps} className={className ? `rui-menu-item ${className}` : "rui-menu-item"}>
      <span className="rui-menu-indicator" aria-hidden="true">
        {checked ? "●" : ""}
      </span>
      {children}
    </div>
  )
}

/** Group title, not focusable. */
function Label({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div role="presentation" {...props} className={className ? `rui-menu-label ${className}` : "rui-menu-label"} />
}

function Separator({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div role="separator" {...props} className={className ? `rui-menu-separator ${className}` : "rui-menu-separator"} />
  )
}

DropdownMenu.Trigger = Trigger
DropdownMenu.Content = Content
DropdownMenu.Item = Item
DropdownMenu.CheckboxItem = CheckboxItem
DropdownMenu.RadioGroup = RadioGroup
DropdownMenu.RadioItem = RadioItem
DropdownMenu.Label = Label
DropdownMenu.Separator = Separator
