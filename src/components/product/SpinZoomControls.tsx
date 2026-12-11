import { ZoomIn, ZoomOut } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MAX_ZOOM, MIN_ZOOM, formatZoom, type ZoomState } from './zoomPan'

export type SpinZoomControlsProps = {
  zoom: ZoomState
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}

// Zoom row under the rotation row. It uses the rotation row's buttons and readout styling. The
// level is announced through a polite live region, so it is not only shown by the image.
export function SpinZoomControls({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
}: SpinZoomControlsProps) {
  const atMin = zoom.scale <= MIN_ZOOM
  const atMax = zoom.scale >= MAX_ZOOM

  return (
    <div className="flex items-center justify-center gap-3">
      <Button
        variant="outline"
        size="md"
        aria-label="Zoom out"
        disabled={atMin}
        onClick={onZoomOut}
      >
        <ZoomOut aria-hidden="true" />
      </Button>
      <span
        aria-live="polite"
        className="min-w-24 text-center text-lg text-foreground tabular-nums"
      >
        {`Zoom ${formatZoom(zoom.scale)}`}
      </span>
      <Button
        variant="outline"
        size="md"
        aria-label="Zoom in"
        disabled={atMax}
        onClick={onZoomIn}
      >
        <ZoomIn aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="md" disabled={atMin} onClick={onReset}>
        Reset zoom
      </Button>
    </div>
  )
}
