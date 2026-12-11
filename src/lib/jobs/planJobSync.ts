import type { TrackedJob } from '@/types/jobs'
import { isTerminalStatus } from './jobStatus'

// The browser allows 6 HTTP/1.1 connections per host and images share the host, so at most
// 3 job event streams may be open at once (D-07).
export const MAX_JOB_STREAMS = 3

export type JobSyncPlan = { stream: string[]; poll: string[] }

// Active means live on the server and not finished. Newest first, so the streams go to the
// jobs the user is most likely watching. A job whose stream failed never takes a stream slot
// again; it is polled instead.
export function planJobSync(
  jobs: readonly TrackedJob[],
  streamFailed: ReadonlySet<string>,
  maxStreams = MAX_JOB_STREAMS,
): JobSyncPlan {
  const active = jobs
    .filter(
      (job) => job.serverState === 'live' && !isTerminalStatus(job.status),
    )
    .sort((a, b) => jobCreatedTime(b) - jobCreatedTime(a))
  const stream = active
    .filter((job) => !streamFailed.has(job.jobId))
    .slice(0, maxStreams)
    .map((job) => job.jobId)
  const streamed = new Set(stream)
  const poll = active
    .filter((job) => !streamed.has(job.jobId))
    .map((job) => job.jobId)
  return { stream, poll }
}

// Epoch milliseconds of createdAt. An unparseable timestamp sorts as the oldest job rather than
// breaking the comparison.
export function jobCreatedTime(job: TrackedJob): number {
  const time = Date.parse(job.createdAt)
  return Number.isNaN(time) ? 0 : time
}
