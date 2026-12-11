import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  ApiError,
  confirmPatientIdentity,
  queryKeys,
  reportIdentityMismatch,
  type ImagingRequestDetails,
} from '@/api'

/**
 * Patient Verification states (Figma 4033:11267 … 4413:47645):
 * idle — scanning and ticking the checklist · mismatch — the wristband is another patient's ·
 * verified — identity confirmed · reported — mismatch reported, request paused.
 */
export type VerificationPhase = 'idle' | 'mismatch' | 'verified' | 'reported'

export const CHECKS = 4

/** Wristband IDs are compared without spaces and case ("pt-004182" = "PT-004182"). */
const normalize = (id: string) => id.replace(/\s+/g, '').toUpperCase()

type VerificationState = { phase: VerificationPhase; scanned: string; checks: boolean[] }

/** A request on hold opens as reported; re-scanning the wristband starts verification again. */
function initialState(request: ImagingRequestDetails): VerificationState {
  if (request.hold) return { phase: 'reported', scanned: '', checks: all(false) }
  if (request.verifiedAt)
    return { phase: 'verified', scanned: request.patient.patientCode, checks: all(true) }
  return { phase: 'idle', scanned: '', checks: all(false) }
}

function all(value: boolean) {
  return Array.from({ length: CHECKS }, () => value)
}

export function usePatientVerification(request: ImagingRequestDetails) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<VerificationState>(() => initialState(request))
  const [confirmOpen, setConfirmOpen] = useState(false)
  const expected = request.patient.patientCode
  const matches = normalize(state.scanned) === normalize(expected)

  const saved = (details: ImagingRequestDetails) => {
    queryClient.setQueryData(queryKeys.imaging.detail(request.id), details)
    void queryClient.invalidateQueries({ queryKey: queryKeys.visits.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.queue() })
  }

  const confirm = useMutation({
    mutationFn: () => confirmPatientIdentity(request),
    onSuccess: (details) => {
      saved(details)
      setState({ phase: 'verified', scanned: expected, checks: all(true) })
    },
    // 409 = the server says the identity does not match: same state as a wrong wristband.
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        setState((s) => ({ ...s, phase: 'mismatch' }))
      }
    },
  })

  // The design has no reason field, so the reason says what the screen saw.
  const reason =
    state.scanned.trim() && !matches
      ? `Wristband ${state.scanned.trim()} does not match the expected ${expected}.`
      : 'The patient does not match the imaging request.'

  const report = useMutation({
    mutationFn: () => reportIdentityMismatch(request, reason),
    onSuccess: (details) => {
      saved(details)
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      setConfirmOpen(false)
      setState((s) => ({ ...s, phase: 'reported' }))
    },
  })

  const editable = state.phase === 'idle' || state.phase === 'mismatch'

  return {
    ...state,
    expected,
    matches,
    editable,
    /** Confirm identity needs the right wristband and every check ticked. */
    canConfirm: state.phase === 'idle' && matches && state.checks.every(Boolean),
    /** Typing again clears a mismatch; the next scan is checked when the field is left. */
    setScanned: (scanned: string) =>
      setState((s) =>
        s.phase === 'idle' || s.phase === 'mismatch' ? { ...s, scanned, phase: 'idle' } : s,
      ),
    /** End of a scan (Enter or leaving the field): another patient's ID shows the mismatch. */
    checkScan: () =>
      setState((s) =>
        s.phase === 'idle' && s.scanned.trim() && normalize(s.scanned) !== normalize(expected)
          ? { ...s, phase: 'mismatch' }
          : s,
      ),
    /** The checklist is locked once the identity is verified or the mismatch reported. */
    toggleCheck: (index: number) =>
      setState((s) =>
        s.phase === 'idle' || s.phase === 'mismatch'
          ? { ...s, checks: s.checks.map((c, i) => (i === index ? !c : c)) }
          : s,
      ),
    rescan: () => setState({ phase: 'idle', scanned: '', checks: all(false) }),
    /** Demo key E: a scan of another patient's wristband (PT-004182 → PT-004128, as in Figma). */
    simulateMismatch: () =>
      setState((s) => ({ ...s, scanned: swapLastDigits(expected), phase: 'mismatch' })),
    confirmOpen,
    openReport: () => {
      report.reset()
      setConfirmOpen(true)
    },
    closeReport: () => setConfirmOpen(false),
    confirm,
    report,
  }
}

function swapLastDigits(id: string): string {
  const swapped = id.slice(0, -2) + id.slice(-1) + id.slice(-2, -1)
  return swapped === id ? id.slice(0, -1) + ((Number(id.slice(-1)) + 1) % 10) : swapped
}
