import { useEffect, useReducer, type ReactNode } from 'react'
import { JobsContext } from '@/api/jobs/jobsContext'
import { loadTrackedJobs, saveTrackedJobs } from '@/api/jobs/jobsStorage'
import type { EventSourceFactory } from '@/api/jobs/subscribeToJob'
import { useJobLiveUpdates } from '@/api/jobs/useJobLiveUpdates'
import { jobsReducer } from '@/lib/jobs/jobsReducer'
import type { TrackedJob } from '@/types/jobs'

export type JobsProviderProps = {
  children: ReactNode
  // Tests seed the registry directly; the app loads it from localStorage.
  initialJobs?: readonly TrackedJob[]
  // Tests inject a fake event source; the app uses the browser EventSource.
  createEventSource?: EventSourceFactory
}

// Holds the tracked-jobs registry for the whole app, mirrors every change to localStorage (D-02)
// and keeps the active jobs live from any page.
export function JobsProvider({
  children,
  initialJobs,
  createEventSource,
}: JobsProviderProps) {
  const [jobs, dispatch] = useReducer(
    jobsReducer,
    initialJobs,
    (seed) => seed ?? loadTrackedJobs(),
  )

  useEffect(() => {
    saveTrackedJobs(jobs)
  }, [jobs])

  const syncIssue = useJobLiveUpdates(jobs, dispatch, { createEventSource })

  return (
    <JobsContext value={{ jobs, dispatch, syncIssue }}>{children}</JobsContext>
  )
}
