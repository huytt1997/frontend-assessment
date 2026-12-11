import { useEffect, useReducer, type ReactNode } from 'react'
import { JobsContext } from '@/api/jobs/jobsContext'
import { loadTrackedJobs, saveTrackedJobs } from '@/api/jobs/jobsStorage'
import { jobsReducer } from '@/lib/jobs/jobsReducer'
import type { TrackedJob } from '@/types/jobs'

export type JobsProviderProps = {
  children: ReactNode
  // Tests seed the registry directly; the app loads it from localStorage.
  initialJobs?: readonly TrackedJob[]
}

// Holds the tracked-jobs registry for the whole app and mirrors every change to localStorage (D-02).
export function JobsProvider({ children, initialJobs }: JobsProviderProps) {
  const [jobs, dispatch] = useReducer(
    jobsReducer,
    initialJobs,
    (seed) => seed ?? loadTrackedJobs(),
  )

  useEffect(() => {
    saveTrackedJobs(jobs)
  }, [jobs])

  return <JobsContext value={{ jobs, dispatch }}>{children}</JobsContext>
}
