import { readStored, writeStorage } from '@/hooks/localStorageIO'
import {
  TRACKED_JOBS_VERSION,
  storedJobsSchema,
  type StoredJobs,
  type TrackedJob,
} from '@/types/jobs'

export const TRACKED_JOBS_STORAGE_KEY = 'phiro.trackedJobs'

const EMPTY_STORED_JOBS: StoredJobs = {
  version: TRACKED_JOBS_VERSION,
  jobs: [],
}

// D-02: the stored value is a disposable client cache. A value of another version, invalid JSON
// or a failed validation is discarded (readStored warns) and the registry starts empty.
export function loadTrackedJobs(): TrackedJob[] {
  const stored = readStored(
    TRACKED_JOBS_STORAGE_KEY,
    EMPTY_STORED_JOBS,
    isStoredJobs,
  )
  return [...stored.jobs]
}

// A failed write warns inside writeStorage and the job stays in memory.
export function saveTrackedJobs(jobs: readonly TrackedJob[]): void {
  writeStorage(TRACKED_JOBS_STORAGE_KEY, {
    version: TRACKED_JOBS_VERSION,
    jobs,
  })
}

function isStoredJobs(value: unknown): value is StoredJobs {
  return storedJobsSchema.safeParse(value).success
}
