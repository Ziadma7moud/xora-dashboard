import { useDemoStore } from '@/demo/demoStore'

/** Error thrown by the API layer; `status` mirrors the future HTTP status (0 = no connection). */
export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status = 500) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** True when the request never got a usable answer (offline, timeout, 5xx). */
export function isNetworkError(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status >= 500)
}

/** Fake network latency, 600–1200 ms (CLAUDE.md). */
export function delay(min = 600, max = 1200) {
  return new Promise<void>((resolve) => setTimeout(resolve, min + Math.random() * (max - min)))
}

/** Runs a mock handler after the fake delay. Swap the body for `fetch` when the Node API is ready. */
export async function mock<T>(handler: () => T): Promise<T> {
  await delay()
  const demo = useDemoStore.getState()
  if ((typeof navigator !== 'undefined' && !navigator.onLine) || demo.offline) {
    throw new ApiError('You are offline. Check your connection and try again.', 0)
  }
  if (demo.consumeFailure()) {
    throw new ApiError('The server could not be reached.', 503)
  }
  return structuredClone(handler())
}
