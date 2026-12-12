import { useEffect, useEffectEvent, useState } from 'react'
import type { FieldValues, UseFormReturn } from 'react-hook-form'
import { useAuthStore } from '@/store/authStore'

/** How long after the last change a draft is saved by itself. */
const AUTOSAVE_MS = 2000

/** Entries not saved yet, per doctor, case and form: switching tabs must not lose them. */
const kept = new Map<string, FieldValues>()
useAuthStore.subscribe((state) => {
  if (!state.session) kept.clear()
})

const keyOf = (visitId: string, form: string) =>
  `${useAuthStore.getState().session?.userId}/${visitId}/${form}`

/** Entries of this case that were typed but not saved ("report", "prescription"). */
export const hasUnsaved = (visitId: string, form: string) => kept.has(keyOf(visitId, form))

/** Start values of a case form: what was typed before, or else what the server has. */
export const keptValues = <T extends FieldValues>(visitId: string, form: string, saved: T): T =>
  (kept.get(keyOf(visitId, form)) as T | undefined) ?? saved

/**
 * Keeps the entries of a case form while the doctor moves between tabs. `unsaved` = something
 * differs from `saved`, the values the server has.
 */
export function useKeptForm<T extends FieldValues>(
  visitId: string,
  name: string,
  form: UseFormReturn<T>,
  saved: T,
) {
  const key = keyOf(visitId, name)
  const [unsaved, setUnsaved] = useState(() => kept.has(key))
  const { subscribe } = form
  const changed = useEffectEvent((values: T) => {
    const same = JSON.stringify(values) === JSON.stringify(saved)
    if (same) kept.delete(key)
    else kept.set(key, structuredClone(values))
    setUnsaved(!same)
  })

  useEffect(
    () => subscribe({ formState: { values: true }, callback: ({ values }) => changed(values) }),
    [subscribe, key],
  )

  return {
    unsaved,
    /** Call after a save: changes typed while it ran stay unsaved. */
    markSaved: (values: T) => {
      if (JSON.stringify(values) !== JSON.stringify(form.getValues())) return
      kept.delete(key)
      setUnsaved(false)
    },
  }
}

/** Runs `onIdle` a moment after the last change of the form (autosaved drafts). */
export function useAutosave<T extends FieldValues>(
  form: UseFormReturn<T>,
  onIdle: (values: T) => void,
) {
  const idle = useEffectEvent(() => onIdle(form.getValues()))
  const { subscribe } = form
  useEffect(() => {
    let timer: number | undefined
    const stop = subscribe({
      formState: { values: true },
      callback: () => {
        window.clearTimeout(timer)
        timer = window.setTimeout(() => idle(), AUTOSAVE_MS)
      },
    })
    return () => {
      stop()
      window.clearTimeout(timer)
    }
  }, [subscribe])
}
