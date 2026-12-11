import { useMutation } from '@tanstack/react-query'
import { File as FileIcon } from 'lucide-react'
import { getRegistrationForm, type PatientDocument } from '@/api'
import { Alert, Button } from '@/components/ui'
import { formatDayTime } from '@/lib/dates'
import { DetailCard } from './DetailCard'

/** Documents tab: administrative paperwork only (Figma 2525:23770). */
export function DocumentsTab({
  patientId,
  documents,
}: {
  patientId: string
  documents: PatientDocument[]
}) {
  // The registration form is the only document.
  const form = useMutation({ mutationFn: () => getRegistrationForm(patientId) })

  const open = () => {
    // The tab opens now, while this is still the user's click: later it is blocked as a pop-up.
    const tab = window.open('', '_blank')
    form.mutate(undefined, {
      onSuccess: (file) => {
        const url = URL.createObjectURL(file)
        if (tab) tab.location.href = url
        else window.location.assign(url)
        setTimeout(() => URL.revokeObjectURL(url), 60_000)
      },
      onError: () => tab?.close(),
    })
  }

  return (
    <DetailCard title="Administrative documents">
      <p className="text-12-regular text-gray-500">
        Registration and visit paperwork only. Clinical reports are available to clinical staff.
      </p>
      {form.isError && (
        <Alert type="error" title="Could not open the document" onDismiss={() => form.reset()}>
          Check your connection and try again.
        </Alert>
      )}
      <ul className="flex flex-col">
        {documents.map((doc) => (
          <li key={doc.id} className="flex items-center gap-3 border-b border-gray-50 py-2.5">
            <FileIcon className="size-5 shrink-0 text-gray-700" aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-14-medium text-gray-800">{doc.name}</span>
              <span className="text-12-regular text-gray-500">
                Added {formatDayTime(doc.addedAt)}
              </span>
            </div>
            <Button variant="neutral" loading={form.isPending} onClick={open}>
              Open
            </Button>
          </li>
        ))}
      </ul>
    </DetailCard>
  )
}
