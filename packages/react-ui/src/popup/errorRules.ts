export type PopupMessages = {
  networkFailure: string
  forbidden: string
  notFound: string
  serverError: string
  requestFailed: (status: number) => string
}

export const defaultMessages: PopupMessages = {
  networkFailure: "The server is unreachable.",
  forbidden: "You are not allowed to do this.",
  notFound: "The requested resource was not found.",
  serverError: "The server ran into an error.",
  requestFailed: status => `The request failed (${status}).`,
}

/** What a failed request carried, for callers that record failures instead of only showing them. */
export type FetchErrorReport = {
  /** The message shown to the user, already humanised by the rules. */
  message: string
  method: string
  url: string
  /** Absent when the request never reached a response. */
  status?: number
  /** The thrown cause, when the failure was a network one. */
  cause?: unknown
}

export type ErrorRulesOptions = {
  /** Statuses that never raise a popup. Form input errors by default. */
  ignoredStatuses?: number[]
  /** Paths whose 401 is a session probe, not a failure the user should see. */
  authProbePaths?: string[]
  messages?: Partial<PopupMessages>
}

export type ErrorRules = {
  networkFailureMessage: string
  shouldReportFailure: (cause: unknown) => boolean
  /** The messages a response should raise; empty when it is not worth a popup. */
  inspectResponse: (res: Response) => Promise<string[]>
}

export function createErrorRules(options: ErrorRulesOptions = {}): ErrorRules {
  const ignoredStatuses = options.ignoredStatuses ?? [400, 422]
  const authProbePaths = options.authProbePaths ?? ["/auth/me"]
  const messages = { ...defaultMessages, ...options.messages }

  const isAuthProbe = (url: string): boolean => matchesPath(url, authProbePaths)

  const shouldReportResponse = (res: Response): boolean => {
    if (res.ok) return false
    if (ignoredStatuses.includes(res.status)) return false
    if (res.status === 401 && isAuthProbe(res.url)) return false
    return true
  }

  return {
    networkFailureMessage: messages.networkFailure,

    shouldReportFailure(cause) {
      return !(cause instanceof Error && cause.name === "AbortError")
    },

    async inspectResponse(res) {
      if (!shouldReportResponse(res)) return []
      return [(await readBodyMessage(res)) ?? genericMessage(res.status, messages)]
    },
  }
}

/** One entry of a GraphQL response's `errors` array. */
export type GraphqlError = {
  message: string
  path?: ReadonlyArray<string | number>
  extensions?: Record<string, unknown>
}

export type GraphqlErrorRulesOptions = ErrorRulesOptions & {
  /** Paths whose responses are read for a GraphQL `errors` array. */
  graphqlPaths?: string[]
  /** Turns one GraphQL error into the popup sentence; `null` keeps it silent. Defaults to its message. */
  describeGraphqlError?: (error: GraphqlError) => string | null
}

/**
 * GraphQL reports failures in the body, usually with a 200: on the GraphQL paths the `errors`
 * array wins over the status, and the HTTP rules only take over when the body carries none.
 */
export function createGraphqlErrorRules(options: GraphqlErrorRulesOptions = {}): ErrorRules {
  const httpRules = createErrorRules(options)
  const graphqlPaths = options.graphqlPaths ?? ["/graphql"]
  const describe = options.describeGraphqlError ?? (error => error.message)

  return {
    ...httpRules,

    async inspectResponse(res) {
      if (!matchesPath(res.url, graphqlPaths)) return httpRules.inspectResponse(res)

      const errors = await readGraphqlErrors(res)
      if (errors === null) return httpRules.inspectResponse(res)

      // An error the caller chose to silence must not resurface as a generic message.
      const messages = errors.map(describe).map(message => message?.trim() ?? "").filter(message => message !== "")
      return [...new Set(messages)]
    },
  }
}

function matchesPath(url: string, paths: string[]): boolean {
  return paths.some(path => {
    try {
      return new URL(url).pathname.endsWith(path)
    } catch {
      return url.includes(path)
    }
  })
}

/** The errors a GraphQL body carries, or `null` when it carries none (or is not GraphQL JSON). */
async function readGraphqlErrors(res: Response): Promise<GraphqlError[] | null> {
  try {
    const body: unknown = await res.clone().json()
    // A server that accepts batching answers with an array of results.
    const results = Array.isArray(body) ? body : [body]
    const errors = results.flatMap(result => {
      const list = (result as { errors?: unknown } | null)?.errors
      return Array.isArray(list) ? list.filter(isGraphqlError) : []
    })
    return errors.length > 0 ? errors : null
  } catch {
    return null
  }
}

function isGraphqlError(value: unknown): value is GraphqlError {
  return typeof value === "object" && value !== null && typeof (value as { message?: unknown }).message === "string"
}

async function readBodyMessage(res: Response): Promise<string | null> {
  try {
    const body = (await res.clone().json()) as { message?: unknown }
    return typeof body.message === "string" && body.message.trim() !== "" ? body.message.trim() : null
  } catch {
    return null
  }
}

function genericMessage(status: number, messages: PopupMessages): string {
  if (status === 401 || status === 403) return messages.forbidden
  if (status === 404) return messages.notFound
  if (status >= 500) return messages.serverError
  return messages.requestFailed(status)
}
