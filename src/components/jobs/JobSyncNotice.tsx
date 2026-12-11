import type { JobSyncIssue } from '@/api/jobs/jobSyncTypes'
import { assertNever } from '@/lib/assertNever'

export type JobSyncNoticeProps = { issue: JobSyncIssue | null }

const MILLISECONDS_PER_SECOND = 1000

// Shown only while live updates are impaired. Polling pauses on a 429, so the countdown says when
// it resumes; a network failure says that it is retrying.
export function JobSyncNotice({ issue }: JobSyncNoticeProps) {
  if (issue === null) return null
  return (
    <p
      role="status"
      className="border border-warning bg-warning-subtle p-3 text-sm text-warning"
    >
      {noticeText(issue)}
    </p>
  )
}

function noticeText(issue: JobSyncIssue): string {
  switch (issue.kind) {
    case 'rate-limited':
      return `Live updates paused, retrying in ${secondsUntil(issue.retryAt)}`
    case 'unreachable':
      return 'Live updates unavailable, retrying'
    default:
      return assertNever(issue)
  }
}

function secondsUntil(retryAt: number): string {
  const seconds = Math.max(
    1,
    Math.ceil((retryAt - Date.now()) / MILLISECONDS_PER_SECOND),
  )
  return seconds === 1 ? '1 second' : `${seconds} seconds`
}
