import { createContext, type Dispatch } from 'react'
import type { JobsAction, TrackedJob } from '@/types/jobs'
import type { JobSyncIssue } from './jobSyncTypes'

export type JobsContextValue = {
  jobs: readonly TrackedJob[]
  dispatch: Dispatch<JobsAction>
  // Set while live updates are impaired (rate limited or unreachable); null otherwise.
  syncIssue: JobSyncIssue | null
}

// Null outside a JobsProvider; useTrackedJobs turns that into a descriptive error.
export const JobsContext = createContext<JobsContextValue | null>(null)
