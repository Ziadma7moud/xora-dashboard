import { QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'
import { useAuthStore } from '@/store/authStore'
import { syncDbAcrossTabs } from '@/store/syncTabs'
import { queryClient } from './queryClient'
import { router } from './router'

export function App() {
  useEffect(() => syncDbAcrossTabs(queryClient), [])
  // Signed out (log out, or the API answered 401): drop everything the last user loaded.
  useEffect(
    () =>
      useAuthStore.subscribe((state, previous) => {
        if (previous.session && !state.session) queryClient.clear()
      }),
    [],
  )
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
