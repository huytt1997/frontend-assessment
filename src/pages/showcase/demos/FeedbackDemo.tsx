import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import type { Tone } from '@/types/ui'

const TONES: Tone[] = [
  'neutral',
  'primary',
  'success',
  'warning',
  'danger',
  'info',
]

// Showcase only: a deletable usage example for Spinner, Skeleton and Badge.
// See docs/components/primitives.md.
export default function FeedbackDemo() {
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Spinner</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" label="Saving changes" />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Skeleton</h2>
        <p className="text-sm text-muted-foreground">
          Placeholders for content that is still loading. They are hidden from
          assistive technology, so pair them with a Spinner or a label.
        </p>
        <div className="flex max-w-sm flex-col gap-2">
          <Skeleton shape="circle" />
          <Skeleton shape="text" />
          <Skeleton shape="text" className="w-2/3" />
          <Skeleton shape="rect" />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Badge</h2>
        <p className="text-sm text-muted-foreground">
          The label text carries the meaning; the tone only adds emphasis.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {TONES.map((tone) => (
            <Badge key={tone} tone={tone}>
              {tone}
            </Badge>
          ))}
          <Badge tone="success" size="sm">
            Small
          </Badge>
        </div>
      </section>
    </div>
  )
}
