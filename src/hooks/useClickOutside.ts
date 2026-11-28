import { useEffect, type RefObject } from 'react'

/**
 * Calls `onOutside` on a pointer-down outside `ref` or on Escape, while `active`.
 * Clicks on elements matching `ignoreSelector` (e.g. the trigger button) are ignored so it can toggle.
 */
export function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  onOutside: () => void,
  active = true,
  ignoreSelector?: string,
) {
  useEffect(() => {
    if (!active) return
    const handlePointer = (event: PointerEvent) => {
      const target = event.target as Element
      if (ignoreSelector && target.closest?.(ignoreSelector)) return
      if (ref.current && !ref.current.contains(target)) onOutside()
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOutside()
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [ref, onOutside, active, ignoreSelector])
}
