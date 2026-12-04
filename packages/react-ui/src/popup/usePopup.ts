import { createContext, useContext } from "react"
import type { ReactNode } from "react"

export type PushOptions = {
  /** Group whose box shows the message. Omitted: the anonymous default group. */
  group?: string
  /** Dedup key within the group. Strings dedup by value; other content only through `id`. */
  id?: string
}

export type PopupApi = {
  /** Shows `content` in its group's box until closed (× or the group's `duration`). */
  push: (content: ReactNode, options?: PushOptions) => void
  /** Closes one group's box, or every box when called without a group. */
  dismiss: (group?: string) => void
}

export const PopupContext = createContext<PopupApi | null>(null)

export function usePopup(): PopupApi {
  const ctx = useContext(PopupContext)
  if (!ctx) throw new Error("usePopup must be used within PopupProvider")
  return ctx
}
