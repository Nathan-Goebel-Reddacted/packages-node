import { version } from "react"
import type { ReactElement, Ref } from "react"

const REF_IN_PROPS = Number.parseInt(version, 10) >= 19

/** The ref set on a child element: React 18 keeps it on the element, React 19 in its props (reading element.ref warns there). */
export function getElementRef<T>(element: ReactElement): Ref<T> | undefined {
  return REF_IN_PROPS
    ? (element.props as { ref?: Ref<T> }).ref
    : (element as unknown as { ref?: Ref<T> }).ref
}

export function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as { current: T | null }).current = value
}
