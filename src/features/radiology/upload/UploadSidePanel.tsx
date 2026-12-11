import { CircleCheck, CircleX } from 'lucide-react'
import { Select, TextArea, type SelectOption } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { Side } from '@/types/domain'
import type { CheckState } from './uploadText'
import type { ImageDetailsForm } from './useImageDetails'

const card = 'flex min-w-0 flex-col rounded-xl border border-gray-100 bg-gray-25 p-6'

const CHECK: Record<CheckState, { text: string; icon: string }> = {
  done: { text: 'text-green-600', icon: 'text-green-500' },
  todo: { text: 'text-gray-600', icon: 'text-gray-300' },
  error: { text: 'text-error-500', icon: 'text-error-500' },
}

/** "Before you upload": requirements ticked as the views are uploaded. */
export function UploadChecklist({ items }: { items: { label: string; state: CheckState }[] }) {
  return (
    <section className={cn(card, 'gap-3')}>
      <h2 className="text-18-semibold text-gray-800">Before you upload</h2>
      <ul className="flex flex-col gap-3">
        {items.map(({ label, state }) => {
          const Icon = state === 'error' ? CircleX : CircleCheck
          return (
            <li
              key={label}
              className={cn('flex items-center gap-2 text-14-regular', CHECK[state].text)}
            >
              <Icon
                className={cn('size-5 shrink-0', CHECK[state].icon)}
                strokeWidth={1.67}
                aria-hidden
              />
              {label}
              <span className="sr-only">
                {state === 'done' ? '(done)' : state === 'error' ? '(problem)' : ''}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const SIDES: SelectOption[] = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'bilateral', label: 'Bilateral' },
]

/**
 * "Image details": side and technician note, saved with each image. `allSaved` says there is no
 * upload left to carry a change.
 */
export function ImageDetailsCard({
  details,
  allSaved,
}: {
  details: ImageDetailsForm
  allSaved: boolean
}) {
  const unsent = allSaved && details.changed
  return (
    <section className={cn(card, 'gap-4')}>
      <h2 className="text-18-semibold text-gray-800">Image details</h2>
      {/* pb-5.5: the empty 16px helper row (+6px gap) drawn under both fields in Figma. */}
      <Select
        label="Side"
        options={SIDES}
        value={details.side}
        onChange={(side) => details.setSide(side as Side)}
        className="pb-5.5"
      />
      <TextArea
        label="Technician note (optional)"
        placeholder="Add positioning notes or image quality remarks…"
        value={details.note}
        maxLength={500}
        onChange={(e) => details.setNote(e.target.value)}
        helper={unsent ? 'Replace an image to save this change.' : undefined}
        className={unsent ? undefined : 'pb-5.5'}
      />
    </section>
  )
}
