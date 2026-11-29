import { QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router/dom'
import { syncDbAcrossTabs } from '@/store/syncTabs'
import { queryClient } from './queryClient'
import { router } from './router'

export function App() {
  useEffect(() => syncDbAcrossTabs(queryClient), [])
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
