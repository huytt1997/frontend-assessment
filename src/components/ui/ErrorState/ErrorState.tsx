import { Button } from '@/components/ui/Button'
import { Stack } from '@/components/ui/Stack'

export type ErrorStateProps = {
  title?: string
  message?: string
  onRetry?: () => void
  retryLabel?: string
}

const DEFAULT_TITLE = 'Something went wrong'
const DEFAULT_RETRY_LABEL = 'Try again'

// role="alert" announces the failure when it appears. Only a human-readable
// message string is accepted, so raw error objects and stack traces never
// reach the UI. The retry button renders only when a handler is supplied.
export function ErrorState({
  title = DEFAULT_TITLE,
  message,
  onRetry,
  retryLabel = DEFAULT_RETRY_LABEL,
}: ErrorStateProps) {
  return (
    <Stack
      role="alert"
      align="center"
      gap={3}
      className="rounded-lg border border-danger bg-danger-subtle p-6 text-center"
    >
      <h2 className="text-lg font-semibold text-danger">{title}</h2>
      {message ? <p className="text-sm text-foreground">{message}</p> : null}
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </Stack>
  )
}
