/** Error thrown by the API layer; `status` mirrors the future HTTP status. */
export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status = 500) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Fake network latency, 600–1200 ms (CLAUDE.md). */
export function delay(min = 600, max = 1200) {
  return new Promise<void>((resolve) => setTimeout(resolve, min + Math.random() * (max - min)))
}

/** Runs a mock handler after the fake delay. Swap the body for `fetch` when the Node API is ready. */
export async function mock<T>(handler: () => T): Promise<T> {
  await delay()
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new ApiError('You are offline. Check your connection and try again.', 0)
  }
  return structuredClone(handler())
}
