import { ArrowRight, Download, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'

// Showcase only: a deletable usage example for Button. See docs/components/primitives.md.
export default function ButtonDemo() {
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Variants</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Sizes</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">States and icons</h2>
        <div className="flex flex-wrap gap-3">
          <Button loading>Saving</Button>
          <Button disabled>Unavailable</Button>
          <Button leftIcon={<Download />}>Download</Button>
          <Button variant="outline" rightIcon={<ArrowRight />}>
            Continue
          </Button>
          <Button fullWidth>Full width</Button>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Icon only</h2>
        <p className="text-sm text-muted-foreground">
          Without a text child, pass an <code>aria-label</code>.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button aria-label="Add item" size="md">
            <Plus aria-hidden="true" />
          </Button>
          <Button aria-label="Delete item" variant="danger" size="md">
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      </section>
    </div>
  )
}
