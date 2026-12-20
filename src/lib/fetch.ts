/** Bounded fetch for static hosting — never hang the story on a slow/CORS provider. */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 10_000,
): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const upstream = init.signal
  const onAbort = () => controller.abort()
  if (upstream) {
    if (upstream.aborted) controller.abort()
    else upstream.addEventListener('abort', onAbort, { once: true })
  }
  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
    upstream?.removeEventListener('abort', onAbort)
  }
}

const inflight = new Map<string, Promise<Response>>()

/** Deduplicate identical in-flight GET requests. */
export function fetchOnce(
  key: string,
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 10_000,
): Promise<Response> {
  const existing = inflight.get(key)
  if (existing) return existing
  const pending = fetchWithTimeout(input, init, timeoutMs).finally(() => {
    inflight.delete(key)
  })
  inflight.set(key, pending)
  return pending
}
