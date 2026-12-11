import { createContext, type Dispatch } from 'react'
import type { JobsAction, TrackedJob } from '@/types/jobs'

export type JobsContextValue = {
  jobs: readonly TrackedJob[]
  dispatch: Dispatch<JobsAction>
}

// Null outside a JobsProvider; useTrackedJobs turns that into a descriptive error.
export const JobsContext = createContext<JobsContextValue | null>(null)
