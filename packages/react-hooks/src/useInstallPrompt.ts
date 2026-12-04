import { useState, useEffect } from "react"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

const DEFAULT_STORAGE_KEY = "pwa-install-dismissed"
const DEFAULT_TTL_MS = 30 * 24 * 60 * 60 * 1000

function isStandalone(): boolean {
  if ((navigator as Navigator & { standalone?: boolean }).standalone === true) return true
  if (window.matchMedia("(display-mode: standalone)").matches) return true
  if (window.matchMedia("(display-mode: fullscreen)").matches) return true
  return false
}

export interface UseInstallPromptOptions {
  /** localStorage key used to track dismissal (default: "pwa-install-dismissed") */
  storageKey?: string
  /** How long a dismissal is remembered in ms (default: 30 days) */
  dismissTtlMs?: number
}

export function useInstallPrompt(options?: UseInstallPromptOptions) {
  const storageKey = options?.storageKey ?? DEFAULT_STORAGE_KEY
  const dismissTtlMs = options?.dismissTtlMs ?? DEFAULT_TTL_MS

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showBanner, setShowBanner] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    const isDismissed = () => {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return false
      const ts = parseInt(raw, 10)
      if (isNaN(ts)) return false
      return Date.now() - ts < dismissTtlMs
    }

    if (isStandalone() || isDismissed()) return

    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
    if (ios) {
      setIsIOS(true)
      setShowBanner(true)
      return
    }

    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowBanner(true)
    }
    window.addEventListener("beforeinstallprompt", handler)
    return () => window.removeEventListener("beforeinstallprompt", handler)
  }, [storageKey, dismissTtlMs])

  const install = async () => {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === "accepted") setShowBanner(false)
    setDeferredPrompt(null)
  }

  const dismiss = () => {
    localStorage.setItem(storageKey, String(Date.now()))
    setShowBanner(false)
  }

  return { showBanner, isIOS, install, dismiss }
}
