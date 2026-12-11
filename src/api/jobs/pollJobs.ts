import type { Dispatch } from 'react'
import { isApiError } from '@/api/errors'
import type { JobsAction } from '@/types/jobs'
import { getJob } from './jobsApi'
import { JOB_POLL_INTERVAL_MS, type PollOutcome } from './jobSyncTypes'

const HTTP_NOT_FOUND = 404
const HTTP_TOO_MANY_REQUESTS = 429

type JobFailure = PollOutcome | { kind: 'gone' }

// Polls the jobs one after another, so one tick never bursts the rate limit. A 404 marks the job
// gone and keeps its last snapshot. A 429 stops the tick. Any other failure is unreachable.
export async function pollJobs(
  jobIds: readonly string[],
  dispatch: Dispatch<JobsAction>,
  signal: AbortSignal,
): Promise<PollOutcome> {
  let unreachable = false
  for (const jobId of jobIds) {
    if (signal.aborted) return { kind: 'aborted' }
    try {
      dispatch({ type: 'snapshot', snapshot: await getJob(jobId, signal) })
    } catch (error) {
      const failure = classify(error)
      if (failure.kind === 'gone') {
        dispatch({ type: 'gone', jobId })
      } else if (
        failure.kind === 'aborted' ||
        failure.kind === 'rate-limited'
      ) {
        return failure
      } else {
        unreachable = true
      }
    }
  }
  return { kind: unreachable ? 'unreachable' : 'ok' }
}

function classify(error: unknown): JobFailure {
  if (!isApiError(error)) return { kind: 'unreachable' }
  if (error.kind === 'aborted') return { kind: 'aborted' }
  if (error.status === HTTP_NOT_FOUND) return { kind: 'gone' }
  if (error.status === HTTP_TOO_MANY_REQUESTS) {
    return {
      kind: 'rate-limited',
      retryAfterMs: error.retryAfterMs ?? JOB_POLL_INTERVAL_MS,
    }
  }
  return { kind: 'unreachable' }
}
