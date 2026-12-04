import type { ErrorRules, FetchErrorReport } from "./errorRules.js"

export type InterceptorHandlers = {
  onRequestStart: () => void
  onError: (message: string) => void
  /**
   * Called for the same failures as `onError`, with what the request itself carried. A popup only
   * needs a sentence; a caller that records failures needs the method, the URL and the status.
   */
  onReport?: (report: FetchErrorReport) => void
}

function describeRequest(input: RequestInfo | URL, init?: RequestInit): { url: string; method: string } {
  if (typeof input === "string") return { url: input, method: init?.method ?? "GET" }
  if (input instanceof URL) return { url: input.href, method: init?.method ?? "GET" }
  return { url: input.url, method: init?.method ?? input.method ?? "GET" }
}

export function createInterceptedFetch(
  original: typeof fetch,
  handlers: InterceptorHandlers,
  rules: ErrorRules
): typeof fetch {
  return async (input, init) => {
    handlers.onRequestStart()
    try {
      const res = await original(input, init)
      for (const message of await rules.inspectResponse(res)) {
        handlers.onError(message)
        handlers.onReport?.({ ...describeRequest(input, init), message, status: res.status })
      }
      return res
    } catch (cause) {
      if (rules.shouldReportFailure(cause)) {
        handlers.onError(rules.networkFailureMessage)
        handlers.onReport?.({ ...describeRequest(input, init), message: rules.networkFailureMessage, cause })
      }
      throw cause
    }
  }
}
