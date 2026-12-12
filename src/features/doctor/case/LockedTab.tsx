import { Navigate } from 'react-router'
import { doctorPaths } from '../shared/caseText'
import { useCaseContext } from './caseContext'

/** Diagnosis, report and prescription are closed while the X-ray and its AI result are awaited. */
export function LockedTab() {
  const { visit } = useCaseContext().bundle
  return <Navigate to={doctorPaths.case(visit.id)} replace />
}
