import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export type ImagePreviewControlsProps = {
  // 1-based position for display, out of count.
  position: number
  count: number
  canPrevious: boolean
  canNext: boolean
  zoomed: boolean
  onPrevious: () => void
  onNext: () => void
  onToggleZoom: () => void
}

// The counter is a polite live region, so a screen reader announces each change ("4 of 10").
// The zoom button keeps one label and reports its state through aria-pressed.
export function ImagePreviewControls({
  position,
  count,
  canPrevious,
  canNext,
  zoomed,
  onPrevious,
  onNext,
  onToggleZoom,
}: ImagePreviewControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button
        variant="outline"
        size="sm"
        leftIcon={<ChevronLeft size={16} />}
        disabled={!canPrevious}
        onClick={onPrevious}
      >
        Previous
      </Button>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {`${position} of ${count}`}
      </p>
      <Button
        variant="outline"
        size="sm"
        aria-pressed={zoomed}
        onClick={onToggleZoom}
      >
        Zoom 2×
      </Button>
      <Button
        variant="outline"
        size="sm"
        rightIcon={<ChevronRight size={16} />}
        disabled={!canNext}
        onClick={onNext}
      >
        Next
      </Button>
    </div>
  )
}
