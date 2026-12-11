import type { Page } from '@playwright/test'
import { E2E_API_BASE } from './mockBackend'

// Answers the job status routes for one test: GET /api/jobs/:id, POST /api/jobs/:id/cancel and
// GET /api/jobs/:id/events. The test owns the job table (setJob, purgeJob). Install it after
// installMockBackend and installJobMock: Playwright tries the most recently registered route
// first, and any other path falls through with route.fallback().
export type MockJobState = {
  status: 'queued' | 'running' | 'done' | 'failed' | 'cancelled'
  progress: number
}

export type JobStatusMock = {
  setJob: (jobId: string, state: MockJobState) => void
  // Makes the job unknown to the server, as after the 600 s purge: every later read is a 404.
  purgeJob: (jobId: string) => void
  // Job ids of every GET /api/jobs/:id, in order (one per poll).
  reads: string[]
  // Job ids of every POST /api/jobs/:id/cancel, in order.
  cancelRequests: string[]
}

const CORS = { 'access-control-allow-origin': '*' }
const CREATED_AT = '2026-12-11T10:00:00Z'
const NOT_FOUND_STATUS = 404
const CONFLICT_STATUS = 409
const TERMINAL_STATES: readonly MockJobState['status'][] = [
  'done',
  'failed',
  'cancelled',
]
// Matches /api/jobs/<id>, /api/jobs/<id>/cancel and /api/jobs/<id>/events.
const JOB_PATH = /^\/api\/jobs\/([^/]+)(\/cancel|\/events)?$/

function reply(status: number, body: unknown) {
  return {
    status,
    contentType: 'application/json',
    headers: CORS,
    body: JSON.stringify(body),
  }
}

function wire(jobId: string, state: MockJobState) {
  return {
    job_id: jobId,
    status: state.status,
    progress: state.progress,
    created_at: CREATED_AT,
    error: null,
  }
}

function notFound(jobId: string) {
  return reply(NOT_FOUND_STATUS, {
    error: { code: 'not_found', message: `unknown job ${jobId}` },
  })
}

export async function installJobStatusMock(page: Page): Promise<JobStatusMock> {
  const table = new Map<string, MockJobState>()
  const mock: JobStatusMock = {
    setJob: (jobId, state) => {
      table.set(jobId, state)
    },
    purgeJob: (jobId) => {
      table.delete(jobId)
    },
    reads: [],
    cancelRequests: [],
  }

  await page.route(`${E2E_API_BASE}/api/jobs/**`, async (route) => {
    const request = route.request()
    const match = JOB_PATH.exec(new URL(request.url()).pathname)
    if (match === null) return route.fallback()
    const jobId = decodeURIComponent(match[1] ?? '')
    const action = match[2] ?? ''
    const state = table.get(jobId)

    if (request.method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: { ...CORS, 'access-control-allow-methods': 'GET, POST' },
      })
    }
    if (request.method() === 'GET' && action === '') {
      mock.reads.push(jobId)
      return route.fulfill(
        state ? reply(200, wire(jobId, state)) : notFound(jobId),
      )
    }
    if (request.method() === 'GET' && action === '/events') {
      if (state === undefined) return route.fulfill(notFound(jobId))
      // One status event with the current state, then the stream ends: the client falls back to
      // polling, as it does when a real stream drops.
      return route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        headers: CORS,
        body: `event: status\ndata: ${JSON.stringify(wire(jobId, state))}\n\n`,
      })
    }
    if (request.method() === 'POST' && action === '/cancel') {
      mock.cancelRequests.push(jobId)
      if (state === undefined) return route.fulfill(notFound(jobId))
      if (TERMINAL_STATES.includes(state.status)) {
        return route.fulfill(
          reply(CONFLICT_STATUS, {
            error: { code: 'conflict', message: 'the job already finished' },
          }),
        )
      }
      const cancelled: MockJobState = { ...state, status: 'cancelled' }
      table.set(jobId, cancelled)
      return route.fulfill(reply(200, wire(jobId, cancelled)))
    }
    return route.fallback()
  })

  return mock
}
