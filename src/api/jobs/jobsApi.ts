import { apiClient } from '@/api/client'
import { jobCreatedSchema } from '@/types/jobs'

// POST /api/jobs answers 202 with the job id. The server never echoes the label back, so the
// caller keeps it in the registry.
export async function createJob(label: string): Promise<{ jobId: string }> {
  const response = await apiClient.post('/api/jobs', jobCreatedSchema, {
    body: { label },
  })
  return { jobId: response.job_id }
}
