import { useEffect, useState, type Dispatch } from 'react'
import type { JobsAction, TrackedJob } from '@/types/jobs'
import {
  browserEventSourceFactory,
  type EventSourceFactory,
} from './subscribeToJob'
import { type JobSyncIssue } from './jobSyncTypes'
import { LiveJobSync } from './liveJobSync'

export { JOB_POLL_INTERVAL_MS, type JobSyncIssue } from './jobSyncTypes'

export type LiveUpdateDeps = {
  // Tests inject a fake; the app uses the browser EventSource when there is one.
  createEventSource?: EventSourceFactory
  now?: () => number
}

// Keeps the given jobs in step with the server from any page: SSE for the newest active jobs,
// polling for the rest. Returns the current sync problem, or null when all is well.
export function useJobLiveUpdates(
  jobs: readonly TrackedJob[],
  dispatch: Dispatch<JobsAction>,
  deps: LiveUpdateDeps = {},
): JobSyncIssue | null {
  const [issue, setIssue] = useState<JobSyncIssue | null>(null)
  const [sync] = useState(() => new LiveJobSync())
  const createEventSource = deps.createEventSource ?? browserEventSourceFactory
  const now = deps.now ?? Date.now

  useEffect(() => {
    sync.start({ dispatch, createEventSource, now, onIssue: setIssue })
    return () => sync.stop()
  }, [sync, dispatch, createEventSource, now])

  useEffect(() => {
    sync.setJobs(jobs)
  }, [sync, jobs])

  return issue
}
