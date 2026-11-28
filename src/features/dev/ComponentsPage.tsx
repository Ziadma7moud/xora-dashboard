import { Toaster } from '@/components/ui'
import { ButtonsSection } from './sections/ButtonsSection'
import { DataSection } from './sections/DataSection'
import { FeedbackSection } from './sections/FeedbackSection'
import { FormsSection } from './sections/FormsSection'
import { MedicalSection } from './sections/MedicalSection'
import { NavigationSection } from './sections/NavigationSection'

const sections = [
  { id: 'buttons', label: 'Buttons', Component: ButtonsSection },
  { id: 'forms', label: 'Form controls', Component: FormsSection },
  { id: 'feedback', label: 'Badges & feedback', Component: FeedbackSection },
  { id: 'navigation', label: 'Navigation', Component: NavigationSection },
  { id: 'data', label: 'Cards & rows', Component: DataSection },
  { id: 'medical', label: 'Medical & upload', Component: MedicalSection },
]

/**
 * Dev-only catalogue of every shared UI component and variant (`/dev/components`).
 * `?section=<id>` renders one category only (handy for screenshot comparison).
 */
export function ComponentsPage() {
  const only = new URLSearchParams(window.location.search).get('section')
  const visible = sections.filter((s) => !only || s.id === only)
  return (
    <div className="min-h-screen bg-primary-25">
      <header className="sticky top-0 z-30 flex items-center gap-6 border-b border-gray-100 bg-gray-25 px-8 py-4">
        <h1 className="text-20-semibold text-gray-800">Xora components</h1>
        <nav className="flex gap-4">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="text-14-medium text-primary-500 hover:underline"
            >
              {s.label}
            </a>
          ))}
        </nav>
      </header>
      <main className="flex flex-col gap-8 p-8">
        {visible.map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </main>
      <Toaster />
    </div>
  )
}
