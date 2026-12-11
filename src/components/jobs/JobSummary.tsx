import {
  describeJobStatus,
  displayStatus,
  type JobDisplayStatus,
} from '@/lib/jobs/jobStatus'
import type { TrackedJob } from '@/types/jobs'

export type JobSummaryProps = { jobs: readonly TrackedJob[] }

// Fixed order, so the summary reads the same whatever the job order is.
const STATUS_ORDER: readonly JobDisplayStatus[] = [
  'queued',
  'running',
  'done',
  'cancelled',
  'failed',
  'unknown',
]

// One line counting the jobs by status, for example "1 queued · 2 in progress · 3 completed".
export function JobSummary({ jobs }: JobSummaryProps) {
  const counts = new Map<JobDisplayStatus, number>()
  for (const job of jobs) {
    const status = displayStatus(job)
    counts.set(status, (counts.get(status) ?? 0) + 1)
  }
  const parts = STATUS_ORDER.flatMap((status) => {
    const count = counts.get(status)
    if (count === undefined) return []
    return [`${count} ${describeJobStatus(status).label.toLowerCase()}`]
  })
  return <p className="text-sm text-muted-foreground">{parts.join(' · ')}</p>
}
