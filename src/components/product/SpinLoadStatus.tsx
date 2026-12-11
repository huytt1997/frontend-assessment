import { Button } from '@/components/ui/Button'

export type SpinLoadStatusProps = {
  total: number
  loaded: number
  failed: number
  onRetry: () => void
}

// Shows the preload progress while frames are still loading, and a retryable line for frames
// that failed. Nothing is shown once every frame has loaded.
export function SpinLoadStatus({
  total,
  loaded,
  failed,
  onRetry,
}: SpinLoadStatusProps) {
  const pending = total - loaded - failed
  if (pending <= 0 && failed === 0) return null

  return (
    <div className="flex flex-col gap-2 text-sm">
      {pending > 0 ? (
        <>
          <progress
            className="h-2 w-full accent-primary"
            value={loaded}
            max={total}
            aria-label="360° views loaded"
          />
          <p className="text-muted-foreground tabular-nums">
            {`Loading views ${loaded} of ${total}`}
          </p>
        </>
      ) : null}
      {failed > 0 ? (
        <div className="flex flex-wrap items-center gap-3 text-danger">
          <p>{`${failed} of ${total} views could not be loaded`}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : null}
    </div>
  )
}
