import { Link } from 'react-router'
import { useCancelJob } from '@/api/jobs/useCancelJob'
import { Button } from '@/components/ui/Button'
import { formatDateTime } from '@/lib/format'
import { displayStatus } from '@/lib/jobs/jobStatus'
import { productPath } from '@/routes/paths'
import type { TrackedJob } from '@/types/jobs'
import { JobProgressBar } from './JobProgressBar'
import { JobStatusBadge } from './JobStatusBadge'

export type JobRowProps = { job: TrackedJob }

// One job in the ledger, as a list item. Columns sit side by side from sm up and stack on phones.
export function JobRow({ job }: JobRowProps) {
  const status = displayStatus(job)
  const { cancel, isPending, acknowledged, failed } = useCancelJob(job.jobId)
  const canCancel =
    job.serverState === 'live' &&
    (job.status === 'queued' || job.status === 'running')

  return (
    <li className="grid gap-3 border-b border-border py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <Link
          to={productPath(job.productId)}
          className="truncate font-medium text-foreground underline"
        >
          {job.productName ?? `Product ${job.productId}`}
        </Link>
        <span className="text-xs text-muted-foreground tabular-nums">
          {job.jobId}
        </span>
        <time
          dateTime={job.createdAt}
          className="text-xs text-muted-foreground"
        >
          {formatDateTime(job.createdAt)}
        </time>
      </div>
      <div>
        <JobStatusBadge status={status} />
      </div>
      <JobProgressBar status={status} progress={job.progress} />
      <div className="flex flex-col items-start gap-2 sm:items-end">
        {canCancel ? (
          <Button
            variant="secondary"
            size="sm"
            loading={isPending}
            aria-label={isPending ? undefined : `Cancel job ${job.jobId}`}
            onClick={cancel}
          >
            {isPending ? 'Cancelling…' : 'Cancel job'}
          </Button>
        ) : null}
        {acknowledged ? (
          <p role="status" className="text-sm text-success">
            Cancel request received
          </p>
        ) : null}
        {failed ? (
          <p role="alert" className="text-sm text-danger">
            Could not cancel the job
          </p>
        ) : null}
        {job.serverState === 'gone' ? (
          <p className="text-xs text-muted-foreground">
            No longer tracked by the server
          </p>
        ) : null}
      </div>
    </li>
  )
}
