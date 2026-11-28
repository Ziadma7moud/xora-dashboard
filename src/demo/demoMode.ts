const STORAGE_KEY = 'xora-demo'

/**
 * Demo mode (CLAUDE.md): on in dev, or when `?demo=1` is in the URL.
 * The URL flag is remembered for the tab so it survives in-app navigation.
 */
export function isDemoMode(): boolean {
  if (import.meta.env.DEV) return true
  if (typeof window === 'undefined') return false
  try {
    if (new URLSearchParams(window.location.search).get('demo') === '1') {
      sessionStorage.setItem(STORAGE_KEY, '1')
      return true
    }
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}
