import type { Page } from '@playwright/test'
import { E2E_API_BASE } from './mockBackend'

// Answers POST /api/jobs for one test. Install it after installMockBackend: Playwright matches the
// most recently registered route first, so this route takes precedence for that one path.
// The 202 job ids count up from job_1 for each installed mock.
const CORS = { 'access-control-allow-origin': '*' }
const RETRY_AFTER_SECONDS = 5

// The answer to the next POST /api/jobs only: a 429, a 500, or a 202 after a delay.
export type NextJob = 'rate-limited' | 'server-error' | { delayMs: number }

export type JobMock = {
  // Parsed JSON body of every POST /api/jobs, in order.
  posts: unknown[]
  setNext: (next: NextJob) => void
}

function reply(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  return {
    status,
    contentType: 'application/json',
    headers: { ...CORS, ...headers },
    body: JSON.stringify(body),
  }
}

export async function installJobMock(page: Page): Promise<JobMock> {
  let pending: NextJob | null = null
  let accepted = 0
  const mock: JobMock = {
    posts: [],
    setNext: (next) => {
      pending = next
    },
  }
  await page.route(`${E2E_API_BASE}/api/jobs`, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: { ...CORS, 'access-control-allow-methods': 'POST' },
      })
    }
    const body: unknown = JSON.parse(route.request().postData() ?? 'null')
    mock.posts.push(body)
    const override = pending
    pending = null
    if (override === 'rate-limited') {
      return route.fulfill(
        reply(
          429,
          { error: { code: 'rate_limited', message: 'Too many requests' } },
          {
            'retry-after': String(RETRY_AFTER_SECONDS),
            'access-control-expose-headers': 'Retry-After',
          },
        ),
      )
    }
    if (override === 'server-error') {
      return route.fulfill(
        reply(500, { error: { code: 'internal', message: 'Something broke' } }),
      )
    }
    if (override) {
      await new Promise((resolve) => setTimeout(resolve, override.delayMs))
    }
    accepted += 1
    return route.fulfill(reply(202, { job_id: `job_${accepted}` }))
  })
  return mock
}
