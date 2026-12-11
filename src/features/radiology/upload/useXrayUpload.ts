import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useReducer, useRef } from 'react'
import {
  ApiError,
  queryKeys,
  uploadXray,
  type ImageDetails,
  type ImagingRequestDetails,
} from '@/api'
import type { View } from '@/types/domain'
import {
  duplicateOf,
  formatSize,
  hasImage,
  isReplacing,
  isUploading,
  rejectionOf,
  slotsReducer,
  typeLabel,
  type PickedFile,
  type Slot,
} from './slots'
import { fileBase } from './uploadText'
import { rememberedImages, rememberImage } from './uploadMemory'

type UploadVars = { view: View; picked: PickedFile; signal: AbortSignal; details: ImageDetails }

/** One slot per requested view. Views already on the server start as uploaded. */
function initialSlots(request: ImagingRequestDetails): Slot[] {
  const memory = rememberedImages(request.id)
  const analysisStarted = request.status !== 'pending' && request.status !== 'verified'
  return request.views.map((view): Slot => {
    if (!analysisStarted && !request.uploadedViews.includes(view)) {
      return { view, phase: 'empty', progress: 0 }
    }
    const saved = memory[view]
    return {
      view,
      phase: 'uploaded',
      progress: 100,
      current: saved
        ? {
            info: { name: saved.fileName, size: formatSize(saved.sizeBytes), type: saved.type },
            hash: saved.hash,
            sizeBytes: saved.sizeBytes,
          }
        : {
            info: { name: `${view} view`, size: '', type: '', meta: 'Uploaded' },
            hash: null,
            sizeBytes: null,
          },
    }
  })
}

/** SHA-256 of the bytes, for the duplicate check. */
async function hashOf(file: File): Promise<string> {
  try {
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return `${file.name}:${file.size}:${file.lastModified}`
  }
}

/**
 * X-ray Upload state: the slots, the upload calls (`POST /imaging-requests/{id}/images`, one per
 * view) and the demo states. When the last view is saved the API starts the AI on its own.
 */
export function useXrayUpload(request: ImagingRequestDetails, details: ImageDetails) {
  const queryClient = useQueryClient()
  const [slots, dispatch] = useReducer(slotsReducer, request, initialSlots)
  const slotsRef = useRef(slots)
  const controllers = useRef(new Map<View, AbortController>())
  const previews = useRef<string[]>([])

  useEffect(() => {
    slotsRef.current = slots
  })

  useEffect(() => {
    const urls = previews.current
    const calls = controllers.current
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url))
      calls.forEach((c) => c.abort())
    }
  }, [])

  const busy = slots.some(isUploading)
  useEffect(() => {
    if (!busy) return
    const id = setInterval(() => dispatch({ type: 'tick' }), 150)
    return () => clearInterval(id)
  }, [busy])

  const mutation = useMutation({
    mutationFn: ({ view, picked, signal, details }: UploadVars) =>
      uploadXray(request.id, view, picked.file, signal, details),
    onSuccess: (image, { view, picked }) => {
      rememberImage(request.id, view, {
        fileName: image?.fileName ?? picked.file.name,
        sizeBytes: image?.sizeBytes ?? picked.file.size,
        type: picked.info.type,
        hash: picked.hash,
      })
      dispatch({
        type: 'uploaded',
        view,
        current: { info: picked.info, hash: picked.hash, sizeBytes: picked.file.size },
      })
      // The request, the visit status and the queue change once the last view is saved.
      void queryClient.invalidateQueries({ queryKey: queryKeys.visits.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.queue() })
    },
    onError: (error, { view, picked, signal }) => {
      if (signal.aborted) return
      const field = error instanceof ApiError ? error.fields?.image : undefined
      if (field === 'type' || field === 'size') {
        dispatch({
          type: 'rejected',
          view,
          reason: field,
          file: { name: picked.file.name, size: picked.info.size },
        })
      } else {
        dispatch({ type: 'failed', view })
      }
    },
    onSettled: (_data, _error, { view, signal }) => {
      if (controllers.current.get(view)?.signal === signal) controllers.current.delete(view)
    },
  })

  const slotOf = (view: View) => slotsRef.current.find((s) => s.view === view)

  async function pick(view: View, file: File) {
    const meta = { name: file.name, size: formatSize(file.size) }
    const reason = rejectionOf(file)
    if (reason) return dispatch({ type: 'rejected', view, reason, file: meta })
    const hash = await hashOf(file)
    const same = duplicateOf(slotsRef.current, hash, file)
    if (same) return dispatch({ type: 'duplicate', view, file: meta, of: same })
    const previewUrl = URL.createObjectURL(file)
    previews.current.push(previewUrl)
    dispatch({
      type: 'picked',
      view,
      picked: {
        file,
        hash,
        info: { name: file.name, size: meta.size, type: typeLabel(file), previewUrl },
      },
    })
  }

  function upload(view: View) {
    const picked = slotOf(view)?.picked
    if (!picked) return
    // Another view may have been saved with the same image since this file was chosen.
    const others = slotsRef.current.filter((s) => s.view !== view)
    const same = duplicateOf(others, picked.hash, picked.file)
    if (same) {
      return dispatch({
        type: 'duplicate',
        view,
        file: { name: picked.file.name, size: picked.info.size },
        of: same,
      })
    }
    const controller = new AbortController()
    controllers.current.set(view, controller)
    dispatch({ type: 'start', view })
    mutation.mutate({ view, picked, signal: controller.signal, details })
  }

  function cancel(view: View) {
    controllers.current.get(view)?.abort()
    dispatch({ type: 'cancel', view })
  }

  /** Demo key T: a 34 MB file on the first view that has no file yet (or its replacement). */
  function demoTooLarge() {
    const target =
      slotsRef.current.find((s) => !hasImage(s) && !isUploading(s)) ?? slotsRef.current[0]!
    const name = `${fileBase(request, target.view)}_raw.png`
    dispatch({ type: 'rejected', view: target.view, reason: 'size', file: { name, size: '34 MB' } })
  }

  /** Demo key D: the image of an uploaded view chosen again for another view. */
  function demoDuplicate() {
    const source = slotsRef.current.find((s) => s.phase === 'uploaded')
    if (!source) return
    const target =
      slotsRef.current.find((s) => !hasImage(s) && !isUploading(s)) ??
      slotsRef.current.find((s) => s.view !== source.view) ??
      source
    const name = `${fileBase(request, target.view)}${hasImage(target) ? '_v2' : ''}.jpg`
    dispatch({
      type: 'duplicate',
      view: target.view,
      file: { name, size: '2.4 MB' },
      of: source.view,
    })
  }

  return {
    slots,
    busy,
    /** Every requested view has an image and nothing is uploading: the AI can run. */
    ready: slots.every(hasImage) && !busy,
    /** A chosen replacement file that leaving would discard. */
    pendingReplacement: slots.find((s) => isReplacing(s) && s.picked),
    pick: (view: View, file: File) => void pick(view, file),
    upload,
    cancel,
    remove: (view: View) => dispatch({ type: 'remove', view }),
    replace: (view: View) => dispatch({ type: 'replace', view }),
    keep: (view: View) => dispatch({ type: 'keep', view }),
    requireAll: () => dispatch({ type: 'require-all' }),
    demoTooLarge,
    demoDuplicate,
  }
}

export type XrayUpload = ReturnType<typeof useXrayUpload>
