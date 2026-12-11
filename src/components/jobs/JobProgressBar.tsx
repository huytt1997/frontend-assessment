import { assertNever } from '@/lib/assertNever'
import { describeJobStatus, type JobDisplayStatus } from '@/lib/jobs/jobStatus'
import { cn } from '@/lib/cn'
import type { Tone } from '@/types/ui'

export type JobProgressBarProps = {
  status: JobDisplayStatus
  progress: number
}

// Static class names, so Tailwind sees each one as a literal.
const FILL_CLASSES = {
  neutral: 'bg-muted-foreground',
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
} as const satisfies Record<Tone, string>

// A linear bar with a numeric readout. The readout says what the number means for each status.
export function JobProgressBar({ status, progress }: JobProgressBarProps) {
  const { tone } = describeJobStatus(status)
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div
        role="progressbar"
        aria-label="Job progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="h-2 min-w-20 flex-1 bg-muted"
      >
        <div
          className={cn('h-full', FILL_CLASSES[tone])}
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-sm whitespace-nowrap text-foreground tabular-nums">
        {readout(status, progress)}
      </span>
    </div>
  )
}

function readout(status: JobDisplayStatus, progress: number): string {
  switch (status) {
    case 'queued':
      return 'Waiting to start'
    case 'running':
    case 'done':
      return `${progress}%`
    case 'cancelled':
    case 'failed':
      return `Stopped at ${progress}%`
    case 'unknown':
      return `Last known ${progress}%`
    default:
      return assertNever(status)
  }
}
