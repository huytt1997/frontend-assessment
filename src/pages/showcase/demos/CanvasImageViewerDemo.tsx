import { CanvasImageViewer } from '@/components/ui/CanvasImageViewer'

// Showcase only: a deletable example of CanvasImageViewer. See docs/components/image-viewer.md.
export default function CanvasImageViewerDemo() {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Zoom and pan the sunset with the toolbar, the keyboard or the mouse
        wheel.
      </p>
      <CanvasImageViewer
        src="/demo-images/sunset.svg"
        alt="Sunset over the hills"
        height={360}
        // The SVG's viewBox is 400x300; without this the browser reports 200x150.
        imageSize={{ width: 400, height: 300 }}
      />
    </div>
  )
}
