import { useInsertionEffect } from "react"

/**
 * Injects `css` once into document.head under `data-rui="<id>"`.
 * Runs before layout (no flash) and is never removed: the CSS is static and light,
 * keeping it avoids flicker when the component remounts.
 */
export function useStyle(id: string, css: string): void {
  useInsertionEffect(() => {
    if (document.head.querySelector(`style[data-rui="${id}"]`)) return
    const style = document.createElement("style")
    style.dataset.rui = id
    style.textContent = css
    document.head.appendChild(style)
  }, [id, css])
}
