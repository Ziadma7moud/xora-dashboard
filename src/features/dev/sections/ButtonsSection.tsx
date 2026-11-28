import { Plus } from 'lucide-react'
import { Button, IconButton, type ButtonVariant } from '@/components/ui'
import { DevItem, DevSection } from '../DevSection'

const variants: ButtonVariant[] = ['primary', 'neutral', 'text', 'destructive']

export function ButtonsSection() {
  return (
    <DevSection id="buttons" title="Buttons">
      <DevItem name="Button" node="2008:599" className="flex-col">
        {variants.map((variant) => (
          <div key={variant} className="flex flex-wrap items-center gap-6">
            <Button variant={variant}>Button</Button>
            <Button variant={variant} disabled>
              Button
            </Button>
            <Button variant={variant} loading>
              Button
            </Button>
            {variant === 'primary' && (
              <>
                <Button feedback="success">Button</Button>
                <Button feedback="error">Button</Button>
              </>
            )}
            <span className="text-12-regular text-gray-400">
              {variant} — hover, focus (Tab) and press live
            </span>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-6">
          <Button size="lg" className="w-[528px]">
            Log in
          </Button>
          <Button size="lg" className="w-[528px]" disabled>
            Log in
          </Button>
          <span className="text-12-regular text-gray-400">
            size=&quot;lg&quot; — 56px auth form button
          </span>
        </div>
      </DevItem>
      <DevItem name="Icon Button" node="2008:631">
        <IconButton icon={<Plus />} label="Add" />
        <IconButton icon={<Plus />} label="Add" disabled />
        <IconButton variant="neutral" icon={<Plus />} label="Add" />
        <IconButton variant="neutral" icon={<Plus />} label="Add" disabled />
      </DevItem>
    </DevSection>
  )
}
