// Reads a JSON response. A non-2xx status throws so the caller can tell a failure
// apart from "no content yet": an empty body yields null.
export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T | null> {
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)

  const body = await res.text()
  if (body.trim() === "") return null
  return JSON.parse(body) as T
}
