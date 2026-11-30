/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** `mock` (default): in-browser mock database. `http`: the real API at `VITE_API_URL`. */
  readonly VITE_API_MODE?: 'mock' | 'http'
  readonly VITE_API_URL?: string
}
