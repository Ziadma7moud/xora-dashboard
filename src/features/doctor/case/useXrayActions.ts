import { useMutation } from '@tanstack/react-query'
import { notifyRadiology, requestNewImage, retryAnalysis } from '@/api'
import type { View } from '@/types/domain'
import { toast } from '@/store/toastStore'
import { failureText, useRefreshCases } from '../shared/useTakeCase'

export type NewImageInput = { views: View[]; reason: string }

/** What the doctor can ask radiology and the AI for. Each one is saved on the server at once. */
export function useXrayActions(requestId: string) {
  const refresh = useRefreshCases()
  const failed = (title: string) => (error: unknown) => {
    void refresh()
    toast({ type: 'error', title, message: failureText(error) })
  }
  return {
    notify: useMutation({
      mutationFn: () => notifyRadiology(requestId),
      onSuccess: () => refresh(),
      onError: failed('Could not notify radiology'),
    }),
    retry: useMutation({
      mutationFn: () => retryAnalysis(requestId),
      onSuccess: () => refresh(),
      onError: failed('Could not retry the analysis'),
    }),
    // The dialog shows its own error, next to what was typed.
    newImage: useMutation({
      mutationFn: (input: NewImageInput) => requestNewImage(requestId, input),
      onSuccess: () => refresh(),
    }),
  }
}

export type XrayActions = ReturnType<typeof useXrayActions>
