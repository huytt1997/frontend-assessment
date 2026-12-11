import { usePrevious } from '@/hooks/usePrevious'
import {
  describeJobStatus,
  displayStatus,
  type JobDisplayStatus,
} from '@/lib/jobs/jobStatus'
import { jobCreatedTime } from '@/lib/jobs/planJobSync'
import type { TrackedJob } from '@/types/jobs'
import { JobRow } from './JobRow'

export type JobListProps = { jobs: readonly TrackedJob[] }

// The ledger: rows newest first under a header row. Only status changes are announced, so
// progress ticks stay silent for screen reader users.
export function JobList({ jobs }: JobListProps) {
  const previous = usePrevious(jobs)
  const newestFirst = [...jobs].sort(
    (a, b) => jobCreatedTime(b) - jobCreatedTime(a),
  )
  return (
    <div className="flex flex-col">
      <div
        aria-hidden="true"
        className="hidden border-y border-border bg-surface py-2 text-xs font-medium text-muted-foreground sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] sm:gap-4"
      >
        <span>Product</span>
        <span>Status</span>
        <span>Progress</span>
        <span className="sm:text-right">Action</span>
      </div>
      <ul aria-label="Tracked jobs" className="flex flex-col">
        {newestFirst.map((job) => (
          <JobRow key={job.jobId} job={job} />
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {transitionMessage(previous, jobs)}
      </p>
    </div>
  )
}

// "Job job_1 completed" for each job whose status changed since the last update.
function transitionMessage(
  previous: readonly TrackedJob[] | undefined,
  current: readonly TrackedJob[],
): string {
  if (previous === undefined) return ''
  const before = new Map(previous.map((job) => [job.jobId, displayStatus(job)]))
  return current
    .flatMap((job) => {
      const was: JobDisplayStatus | undefined = before.get(job.jobId)
      const now = displayStatus(job)
      if (was === undefined || was === now) return []
      return [`Job ${job.jobId} ${describeJobStatus(now).label.toLowerCase()}`]
    })
    .join('. ')
}
