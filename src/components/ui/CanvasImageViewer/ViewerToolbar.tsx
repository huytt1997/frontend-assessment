import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export type ViewerToolbarProps = {
  // null until the view has a size and the fit transform is known.
  zoomPercent: number | null
  disabled: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}

// The zoom level is text inside a polite live region, so a screen reader hears each change
// that a sighted user sees on the canvas.
export function ViewerToolbar({
  zoomPercent,
  disabled,
  onZoomIn,
  onZoomOut,
  onReset,
}: ViewerToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          leftIcon={<ZoomIn size={16} />}
          disabled={disabled}
          onClick={onZoomIn}
        >
          Zoom in
        </Button>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<ZoomOut size={16} />}
          disabled={disabled}
          onClick={onZoomOut}
        >
          Zoom out
        </Button>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RotateCcw size={16} />}
          disabled={disabled}
          onClick={onReset}
        >
          Reset
        </Button>
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {zoomPercent === null ? 'Preparing view' : `Zoom ${zoomPercent}%`}
      </p>
    </div>
  )
}
