// Test-only helpers for the job registry and the create-job flow: a job builder, a fetch whose
// answer the test decides, a stored-registry reader and a 429 response.
import { vi } from 'vitest'
import type { TrackedJob } from '@/types/jobs'

export function trackedJob(overrides: Partial<TrackedJob> = {}): TrackedJob {
  return {
    jobId: 'job_abc',
    status: 'queued',
    progress: 0,
    createdAt: '2026-12-11T10:00:00Z',
    error: null,
    productId: 'ast_00001',
    productName: 'Oak chair',
    label: 'Oak chair (ast_00001)',
    serverState: 'live',
    ...overrides,
  }
}

// The promise exists before any call, so the test may answer before or after the request is sent.
export function pendingFetch() {
  let resolve: (response: Response) => void = () => {}
  const answer = new Promise<Response>((done) => {
    resolve = done
  })
  const fetchMock = vi.fn(() => answer)
  vi.stubGlobal('fetch', fetchMock)
  return { fetchMock, respond: (response: Response) => resolve(response) }
}

export function storedJobs(): unknown[] {
  const raw = JSON.parse(localStorage.getItem('phiro.trackedJobs') ?? 'null')
  return raw?.jobs ?? []
}

export function rateLimitedResponse(retryAfterSeconds: string): Response {
  return new Response(
    JSON.stringify({ error: { code: 'rate_limited', message: 'slow down' } }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': retryAfterSeconds,
      },
    },
  )
}
