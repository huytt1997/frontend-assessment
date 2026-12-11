import { assertNever } from '@/lib/assertNever'
import type { JobsAction, TrackedJob } from '@/types/jobs'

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
    default:
      return assertNever(action.type)
  }
}
