import { cn } from '@/lib/cn'
import type { View } from '@/types/domain'
import { viewStatus, type CaseView } from './xrayCase'

/** The views of the order under the viewer; the chosen one is open (Figma 4042:18944). */
export function ViewTiles({
  views,
  selected,
  broken,
  retake = [],
  onSelect,
}: {
  views: CaseView[]
  selected: View
  broken: View | null
  /** Views radiology must take again. */
  retake?: View[]
  onSelect: (view: View) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {views.map(({ view, image }) => (
        <button
          key={view}
          type="button"
          aria-pressed={view === selected}
          onClick={() => onSelect(view)}
          className={cn(
            'flex h-[52px] min-w-0 cursor-pointer flex-col justify-center gap-0.5 rounded-xl border px-4 text-left',
            view === selected
              ? 'border-primary-500 outline-1 outline-primary-500'
              : 'border-gray-100 hover:border-gray-300',
          )}
        >
          <span className="text-12-regular text-gray-400">{view} view</span>
          <span className="w-full truncate text-14-medium text-gray-800">
            {viewStatus(image, view === broken, retake.includes(view))}
          </span>
        </button>
      ))}
    </div>
  )
}
