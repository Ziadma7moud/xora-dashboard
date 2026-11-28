import { useSyncExternalStore } from 'react'
import { useDemoStore } from '@/demo/demoStore'

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

/** Browser connectivity, combined with the demo "offline" switch. */
export function useOnlineStatus(): boolean {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  )
  const demoOffline = useDemoStore((s) => s.offline)
  return online && !demoOffline
}
