import { ErrorBoundary } from '@/components/ErrorBoundary'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { catalogErrorMessage } from '@/components/catalog/catalogErrorMessage'
import type { ProductFrame } from '@/types/product'
import { SpinViewer } from './SpinViewer'

export type ProductViewerSectionProps = {
  productName: string
  status: 'pending' | 'error' | 'success'
  frames: ProductFrame[] | undefined
  error: unknown
  onRetry: () => void
}

// The viewer's own section. Each query state has an intentional view, and a crash inside the
// viewer is contained here, so the header and the actions stay on screen.
export function ProductViewerSection({
  productName,
  status,
  frames,
  error,
  onRetry,
}: ProductViewerSectionProps) {
  if (status === 'pending') {
    return (
      <div role="status" className="flex flex-col gap-2">
        <span className="sr-only">Loading 360° view…</span>
        <div
          aria-hidden="true"
          className="aspect-square w-full rounded-sm bg-muted motion-safe:animate-pulse"
        />
      </div>
    )
  }
  if (status === 'error') {
    return (
      <ErrorState
        title="Couldn't load the 360° view"
        message={catalogErrorMessage(error)}
        onRetry={onRetry}
        retryLabel="Try again"
      />
    )
  }
  if (frames === undefined || frames.length === 0) {
    return <EmptyState title="No 360° view is available for this product" />
  }
  return (
    <ErrorBoundary
      fallback={({ reset }) => (
        <ErrorState
          title="The 360° viewer stopped working"
          onRetry={reset}
          retryLabel="Try again"
        />
      )}
    >
      <SpinViewer frames={frames} productName={productName} />
    </ErrorBoundary>
  )
}
