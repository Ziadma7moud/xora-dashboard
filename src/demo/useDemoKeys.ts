import { useEffect, useRef } from 'react'
import { isDemoMode } from './demoMode'

type DemoKeyMap = Partial<Record<string, () => void>>

/**
 * Demo keyboard state keys (CLAUDE.md "Demo mode"). Keys are matched case-insensitively and
 * ignored while typing in a field or when a modifier is held. No-op outside demo mode.
 */
export function useDemoKeys(keys: DemoKeyMap) {
  const keysRef = useRef(keys)
  useEffect(() => {
    keysRef.current = keys
  })

  useEffect(() => {
    if (!isDemoMode()) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      const handler = keysRef.current[e.key.toUpperCase()]
      if (!handler) return
      e.preventDefault()
      handler()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
