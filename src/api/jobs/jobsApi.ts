import { apiClient } from '@/api/client'
import { jobCreatedSchema, jobWireSchema, type JobSnapshot } from '@/types/jobs'
import type { z } from 'zod'

// POST /api/jobs answers 202 with the job id. The server never echoes the label back, so the
// caller keeps it in the registry.
export async function createJob(label: string): Promise<{ jobId: string }> {
  const response = await apiClient.post('/api/jobs', jobCreatedSchema, {
    body: { label },
  })
  return { jobId: response.job_id }
}

export type JobWire = z.infer<typeof jobWireSchema>

// Maps a validated wire job (snake_case) to the UI snapshot (camelCase).
export function toJobSnapshot(wire: JobWire): JobSnapshot {
  return {
    jobId: wire.job_id,
    status: wire.status,
    progress: wire.progress,
    createdAt: wire.created_at,
    error: wire.error ?? null,
  }
}

// Rejects with an ApiError: status 404 once the server has purged or lost the job.
export async function getJob(
  jobId: string,
  signal?: AbortSignal,
): Promise<JobSnapshot> {
  const wire = await apiClient.get(jobPath(jobId), jobWireSchema, { signal })
  return toJobSnapshot(wire)
}

// Rejects with an ApiError: 409 when the job already finished, 404 when unknown.
export async function cancelJob(jobId: string): Promise<JobSnapshot> {
  const wire = await apiClient.post(`${jobPath(jobId)}/cancel`, jobWireSchema)
  return toJobSnapshot(wire)
}

function jobPath(jobId: string): string {
  return `/api/jobs/${encodeURIComponent(jobId)}`
}
