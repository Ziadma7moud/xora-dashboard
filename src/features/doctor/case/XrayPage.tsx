import { useNavigate } from 'react-router'
import { Button, EmptyState } from '@/components/ui'
import { CaseCard } from '../shared/CaseCard'
import { canOrderXray } from '../shared/caseProgress'
import { doctorPaths } from '../shared/caseText'
import { useCaseContext } from './caseContext'
import { XrayReview } from './XrayReview'
import { caseXray } from './xrayCase'

/** Case Details › X-ray & AI. Before an order there is nothing to review (Figma 4541:58508). */
export function XrayPage() {
  const { bundle, closed } = useCaseContext()
  const navigate = useNavigate()
  const xray = caseXray(bundle)
  if (xray) return <XrayReview key={xray.request.id} xray={xray} />

  return (
    <CaseCard className="items-center py-12">
      <EmptyState
        title={closed ? 'No X-ray requested' : 'No X-ray requested yet'}
        description={
          closed
            ? 'No X-ray was requested for this visit, so there is no AI result and no AI priority.'
            : 'Request an X-ray if imaging is needed. AI analysis and AI priority appear only after radiology uploads the images and the analysis succeeds.'
        }
      />
      {canOrderXray(bundle.visit) && (
        <Button onClick={() => navigate(doctorPaths.case(bundle.visit.id, 'request-xray'))}>
          Request X-ray
        </Button>
      )}
    </CaseCard>
  )
}
