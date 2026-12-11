import { useContext } from 'react'
import { JobsContext, type JobsContextValue } from '@/api/jobs/jobsContext'

// Returns the tracked jobs and the dispatch for JobsAction. Must be inside a JobsProvider.
export function useTrackedJobs(): JobsContextValue {
  const value = useContext(JobsContext)
  if (value === null) {
    throw new Error('useTrackedJobs must be used inside a <JobsProvider>.')
  }
  return value
}
