import { useEffect } from "react"

// Without this every page shares the title of index.html in the tab, the history
// and the search results.
export function useDocumentTitle(title: string | undefined, siteName: string, fallback?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${siteName}` : (fallback ?? siteName)
  }, [title, siteName, fallback])
}
