import { useState } from 'react'
import { Alert } from '@/components/ui'
import type { Patient } from '@/types/models'
import { CardSkeleton, DetailCard, Detail, DetailRow } from './DetailCard'

type MedicalView = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: Patient }

/**
 * Medical records tab (Figma 2525:23400). Reception sees only what was recorded at registration;
 * clinical data stays with clinical staff. Unavailable state: 2533:26548.
 */
export function MedicalTab({ view, onRetry }: { view: MedicalView; onRetry: () => void }) {
  const [dismissed, setDismissed] = useState({ restricted: false, error: false })

  return (
    <div className="flex flex-col gap-4">
      {view.kind === 'error' && !dismissed.error && (
        <Alert
          type="warning"
          title="Medical information is unavailable"
          actionLabel="Retry"
          onAction={onRetry}
          onDismiss={() => setDismissed((d) => ({ ...d, error: true }))}
        >
          The rest of the record is shown. Try again in a moment.
        </Alert>
      )}

      {view.kind === 'loading' ? (
        <CardSkeleton />
      ) : (
        <DetailCard title="Medical information recorded at registration">
          {view.kind === 'error' ? (
            <p className="text-14-regular text-gray-500">Unavailable right now.</p>
          ) : (
            <DetailRow>
              <Detail label="Allergies" value={view.data.allergies || 'No known allergies'} />
              <Detail
                label="Existing conditions"
                value={view.data.medicalConditions || 'None reported'}
              />
            </DetailRow>
          )}
        </DetailCard>
      )}

      {!dismissed.restricted && (
        <Alert
          type="info"
          title="Clinical information is restricted"
          onDismiss={() => setDismissed((d) => ({ ...d, restricted: true }))}
        >
          Diagnoses, clinical notes, X-ray images and AI results are visible to clinical staff only.
        </Alert>
      )}
    </div>
  )
}
