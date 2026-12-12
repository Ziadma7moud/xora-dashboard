import { useOutletContext } from 'react-router'
import type { CaseBundle } from '@/types/models'

/** What the case layout gives to its tabs. */
export type CaseContext = {
  bundle: CaseBundle
  /** The case is completed or cancelled: the tabs only show what was saved. */
  closed: boolean
}

export const useCaseContext = () => useOutletContext<CaseContext>()
