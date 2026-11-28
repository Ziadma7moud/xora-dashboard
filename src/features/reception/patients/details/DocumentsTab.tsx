import { File as FileIcon } from 'lucide-react'
import type { PatientDocument } from '@/api'
import { Button } from '@/components/ui'
import { formatDayTime } from '@/lib/dates'
import { DetailCard } from './DetailCard'

/** Documents tab: administrative paperwork only (Figma 2525:23770). */
export function DocumentsTab({ documents }: { documents: PatientDocument[] }) {
  return (
    <DetailCard title="Administrative documents">
      <p className="text-12-regular text-gray-500">
        Registration and visit paperwork only. Clinical reports are available to clinical staff.
      </p>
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
            <Button variant="neutral">Open</Button>
          </li>
        ))}
      </ul>
    </DetailCard>
  )
}
