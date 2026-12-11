import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { ProductFrame } from '@/types/product'
import { wrapFrameIndex } from './spinMath'

export type SpinControlsProps = {
  frames: readonly ProductFrame[]
  index: number
  onIndexChange: (index: number) => void
}

// Buttons and a slider share one index. The tick rail sits under the slider: one tick per
// frame at its real angle, with the current angle in the primary colour and a readout between
// the two buttons.
export function SpinControls({
  frames,
  index,
  onIndexChange,
}: SpinControlsProps) {
  const count = frames.length
  const angle = frames[index]?.angle ?? 0
  const angleSpan = Math.max(1, ...frames.map((frame) => frame.angle))
  const step = (delta: number) => {
    onIndexChange(wrapFrameIndex(index + delta, count))
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="md"
          aria-label="Rotate left"
          onClick={() => {
            step(-1)
          }}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <span className="min-w-16 text-center text-lg text-foreground tabular-nums">
          {`${angle}°`}
        </span>
        <Button
          variant="outline"
          size="md"
          aria-label="Rotate right"
          onClick={() => {
            step(1)
          }}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
      <div className="relative h-8">
        {frames.map((frame, position) => {
          const active = position === index
          return (
            <span
              key={frame.index}
              aria-hidden="true"
              style={{ left: `${(frame.angle / angleSpan) * 100}%` }}
              className={cn(
                'absolute bottom-3 w-px -translate-x-1/2 bg-border',
                active ? 'h-5 bg-primary' : 'h-2',
              )}
            />
          )
        })}
        <input
          type="range"
          min={0}
          max={Math.max(0, count - 1)}
          step={1}
          value={index}
          aria-label="Rotation angle"
          aria-valuetext={`${angle}°`}
          onChange={(event) => {
            onIndexChange(Number(event.target.value))
          }}
          className="absolute inset-x-0 bottom-0 w-full accent-primary"
        />
      </div>
    </div>
  )
}
