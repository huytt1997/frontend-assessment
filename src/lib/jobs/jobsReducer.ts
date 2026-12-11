import { assertNever } from '@/lib/assertNever'
import type { JobSnapshot, JobsAction, TrackedJob } from '@/types/jobs'
import { isTerminalStatus } from './jobStatus'

// Pure registry transitions. The list is newest first and holds each job id once.
export function jobsReducer(
  state: readonly TrackedJob[],
  action: JobsAction,
): TrackedJob[] {
  switch (action.type) {
    case 'tracked': {
      const alreadyTracked = state.some((job) => job.jobId === action.job.jobId)
      if (alreadyTracked) return [...state]
      return [action.job, ...state]
    }
    case 'snapshot':
      return updateJob(state, action.snapshot.jobId, (job) =>
        mergeSnapshot(job, action.snapshot),
      )
    case 'gone':
      return updateJob(state, action.jobId, (job) => ({
        ...job,
        serverState: 'gone',
      }))
    default:
      return assertNever(action)
  }
}

// A finished job's status and progress never change, so a late event cannot resurrect a
// cancelled job. While active, progress never decreases even if an event arrives out of order.
function mergeSnapshot(job: TrackedJob, snapshot: JobSnapshot): TrackedJob {
  if (isTerminalStatus(job.status)) return { ...job, serverState: 'live' }
  return {
    ...job,
    status: snapshot.status,
    progress: Math.max(job.progress, snapshot.progress),
    error: snapshot.error,
    serverState: 'live',
  }
}

// Unknown job ids are left out of the update, so the list keeps its order and contents.
function updateJob(
  state: readonly TrackedJob[],
  jobId: string,
  update: (job: TrackedJob) => TrackedJob,
): TrackedJob[] {
  return state.map((job) => (job.jobId === jobId ? update(job) : job))
}
