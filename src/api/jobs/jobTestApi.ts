// Test-only helpers for the job registry and the job status flow: a job builder, a fetch whose
// answer the test decides, a stored-registry reader, a 429 response, and fake event streams.
import { act } from '@testing-library/react'
import { vi } from 'vitest'
import type { TrackedJob } from '@/types/jobs'
import type { EventSourceFactory, JobEventSource } from './subscribeToJob'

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

// A stand-in for one EventSource: the test emits events and reads whether it was closed.
export class FakeJobStream implements JobEventSource {
  readonly url: string
  closed = false
  private readonly listeners = new Map<string, Array<(event: Event) => void>>()

  constructor(url: string) {
    this.url = url
  }

  addEventListener(type: string, listener: (event: Event) => void) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener])
  }

  close() {
    this.closed = true
  }

  emit(type: string, event: Event) {
    for (const listener of this.listeners.get(type) ?? []) listener(event)
  }

  emitError() {
    this.emit('error', new Event('error'))
  }

  emitStatus(job: unknown) {
    this.emit(
      'status',
      new MessageEvent('status', { data: JSON.stringify(job) }),
    )
  }
}

// Every stream the code under test opens is recorded in order.
export function fakeStreams() {
  const streams: FakeJobStream[] = []
  const factory: EventSourceFactory = (url) => {
    const stream = new FakeJobStream(url)
    streams.push(stream)
    return stream
  }
  return { streams, factory }
}

// The job id is the last path segment of a job URL.
export function jobIdFromUrl(url: string): string {
  return new URL(url).pathname.split('/').filter(Boolean).pop() ?? ''
}

export function wireJob(jobId: string, status = 'running', progress = 10) {
  return {
    job_id: jobId,
    status,
    progress,
    created_at: '2026-12-11T10:00:00Z',
    error: null,
  }
}

// Stubs fetch with one answer per job id, computed by the test.
export function stubJobFetch(
  answer: (jobId: string) => Response | Promise<Response>,
) {
  const fetchMock = vi.fn(async (url: string) => answer(jobIdFromUrl(url)))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

// Advances fake time by ms, then lets pending fetches and their body reads run to completion.
export async function tick(ms = 0) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
    for (let turn = 0; turn < 5; turn += 1) {
      await new Promise((done) => setImmediate(done))
    }
  })
}
