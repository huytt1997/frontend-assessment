import { assertNever } from '@/lib/assertNever'
import type { JobStatus, TrackedJob } from '@/types/jobs'
import type { Tone } from '@/types/ui'

// Statuses after which a job no longer changes on the server.
export const TERMINAL_JOB_STATUSES: readonly JobStatus[] = [
  'done',
  'failed',
  'cancelled',
]

export function isTerminalStatus(status: JobStatus): boolean {
  return TERMINAL_JOB_STATUSES.includes(status)
}

// What the UI shows for a job: its server status, or 'unknown' when it went gone while active.
export type JobDisplayStatus = JobStatus | 'unknown'

// A job the server stopped knowing while it was active has no known outcome. A finished job
// keeps its last status (f-job-retained).
export function displayStatus(job: TrackedJob): JobDisplayStatus {
  if (job.serverState === 'gone' && !isTerminalStatus(job.status)) {
    return 'unknown'
  }
  return job.status
}

export type JobStatusIcon =
  'clock' | 'loader' | 'check' | 'ban' | 'alert' | 'help'

export type JobStatusDescription = {
  label: string
  tone: Tone
  icon: JobStatusIcon
}

// Label, colour and icon for each display status. The label and icon carry the meaning; the
// tone is only an accent (accessibility §1).
export function describeJobStatus(
  status: JobDisplayStatus,
): JobStatusDescription {
  switch (status) {
    case 'queued':
      return { label: 'Queued', tone: 'neutral', icon: 'clock' }
    case 'running':
      return { label: 'In progress', tone: 'info', icon: 'loader' }
    case 'done':
      return { label: 'Completed', tone: 'success', icon: 'check' }
    case 'cancelled':
      return { label: 'Cancelled', tone: 'warning', icon: 'ban' }
    case 'failed':
      return { label: 'Failed', tone: 'danger', icon: 'alert' }
    case 'unknown':
      return { label: 'Status unknown', tone: 'neutral', icon: 'help' }
    default:
      return assertNever(status)
  }
}
