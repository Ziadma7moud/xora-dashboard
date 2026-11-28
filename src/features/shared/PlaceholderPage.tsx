/**
 * Temporary page inside the shell until the real Figma page is built.
 * Title/subtitle follow the Figma dashboard page-title style (28/bold + 16/regular).
 */
export function PlaceholderPage({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-28-bold text-primary-800">{title}</h1>
      <p className="text-16-regular text-gray-500">
        {subtitle ?? 'This page is coming in a later build phase.'}
      </p>
    </div>
  )
}
