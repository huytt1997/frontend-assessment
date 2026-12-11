import { z } from 'zod'

// Job types and their Zod schemas (data-integrity §1). Wire shapes are snake_case as the backend
// sends them; the UI uses camelCase snapshots, mapped in src/api/jobs.
export const jobStatusSchema = z.enum([
  'queued',
  'running',
  'done',
  'failed',
  'cancelled',
])
export type JobStatus = z.infer<typeof jobStatusSchema>

const MIN_PROGRESS = 0
const MAX_PROGRESS = 100
// The backend accepts a job label of at most 100 characters (code points).
export const MAX_JOB_LABEL_LENGTH = 100

export const jobCreatedSchema = z.object({
  job_id: z.string().min(1),
})

export const jobWireSchema = z.object({
  job_id: z.string().min(1),
  status: jobStatusSchema,
  progress: z.number().int().min(MIN_PROGRESS).max(MAX_PROGRESS),
  created_at: z.string(),
  error: z.string().nullable().optional(),
})

// The last-known state of a job, as the server reported it.
export type JobSnapshot = {
  jobId: string
  status: JobStatus
  progress: number
  createdAt: string
  error: string | null
}

// `serverState` is 'gone' once the server answered 404 (purged or lost); the snapshot is kept.
export type TrackedJob = JobSnapshot & {
  productId: string
  productName: string | null
  label: string
  serverState: 'live' | 'gone'
}

export const trackedJobSchema: z.ZodType<TrackedJob> = z.object({
  jobId: z.string().min(1),
  status: jobStatusSchema,
  progress: z.number().int().min(MIN_PROGRESS).max(MAX_PROGRESS),
  createdAt: z.string(),
  error: z.string().nullable(),
  productId: z.string().min(1),
  productName: z.string().nullable(),
  label: z.string().min(1).max(MAX_JOB_LABEL_LENGTH),
  serverState: z.enum(['live', 'gone']),
})

// Versioned envelope for localStorage (D-02). An unknown version is discarded on read.
export const TRACKED_JOBS_VERSION = 1
export const storedJobsSchema = z.object({
  version: z.literal(TRACKED_JOBS_VERSION),
  jobs: z.array(trackedJobSchema),
})
export type StoredJobs = z.infer<typeof storedJobsSchema>

export type JobsAction =
  | { type: 'tracked'; job: TrackedJob }
  | { type: 'snapshot'; snapshot: JobSnapshot }
  | { type: 'gone'; jobId: string }
