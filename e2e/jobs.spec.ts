import { expect, test, type Page } from '@playwright/test'
import { JOB_POLL_INTERVAL_MS } from '../src/api/jobs/jobSyncTypes'
import { collectConsoleErrors } from './consoleErrors'
import { installMockBackend, type MockBackend } from './support/mockBackend'
import { installFrameMock } from './support/mockFrames'
import { installJobMock } from './support/mockJobs'
import {
  installJobStatusMock,
  type JobStatusMock,
} from './support/mockJobStatus'

// Mock fixture: ast_00150 is the newest asset, served on the first catalog page.
const PRODUCT_ID = 'ast_00150'
const BUTTON_NAME = 'Create 360° Product View'
const ACCEPTED_TEXT = 'Request accepted. Job job_1 is queued.'
const CANCEL_BUTTON = 'Cancel job job_1'
// A fixed clock: the job timestamps and the poll interval are driven by page.clock, not wall time.
const PINNED_TIME = new Date('2026-12-11T10:00:00Z')

function jobRow(page: Page) {
  return page.getByRole('listitem').filter({ hasText: 'job_1' })
}

// Starts job_1 from the product page, as a user would.
async function createJob(page: Page): Promise<void> {
  await page.goto(`/products/${PRODUCT_ID}`)
  await page.getByRole('button', { name: BUTTON_NAME }).click()
  await expect(page.getByText(ACCEPTED_TEXT)).toBeVisible()
}

async function openJobs(page: Page): Promise<void> {
  await page.goto('/jobs')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Jobs' }),
  ).toBeVisible()
}

// Advances one poll interval, and keeps advancing until the mock sees a new job read. Jobs that
// stream over SSE are not polled, so this waits out the fallback to polling instead of racing it.
async function pollOnce(page: Page, status: JobStatusMock): Promise<void> {
  const before = status.reads.length
  await expect
    .poll(async () => {
      await page.clock.runFor(JOB_POLL_INTERVAL_MS)
      return status.reads.length - before
    })
    .toBeGreaterThan(0)
}

test.describe('job status page', () => {
  let consoleErrors: string[] = []
  let backend: MockBackend
  let status: JobStatusMock

  test.beforeEach(async ({ page }) => {
    consoleErrors = collectConsoleErrors(page)
    backend = await installMockBackend(page)
    await installFrameMock(page)
    await installJobMock(page)
    status = await installJobStatusMock(page)
    await page.clock.install({ time: PINNED_TIME })
    await page.clock.pauseAt(new Date(PINNED_TIME.getTime() + 1000))
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
    expect(backend.unhandled).toEqual([])
  })

  test('finished jobs stay after purge and reload', async ({ page }) => {
    status.setJob('job_1', { status: 'queued', progress: 0 })
    await createJob(page)
    await openJobs(page)
    await expect(jobRow(page).getByText('Queued')).toBeVisible()

    status.setJob('job_1', { status: 'running', progress: 42 })
    await pollOnce(page, status)
    await expect(jobRow(page).getByText('42%')).toBeVisible()

    status.setJob('job_1', { status: 'done', progress: 100 })
    await pollOnce(page, status)
    await expect(jobRow(page).getByText('Completed')).toBeVisible()

    // A finished job is no longer polled, so the purge leaves the row as it was.
    status.purgeJob('job_1')
    await page.clock.runFor(JOB_POLL_INTERVAL_MS)
    await expect(jobRow(page).getByText('Completed')).toBeVisible()

    await page.reload()
    await expect(jobRow(page).getByText('Completed')).toBeVisible()
  })

  test('cancel a running job', async ({ page }) => {
    status.setJob('job_1', { status: 'queued', progress: 0 })
    await createJob(page)
    status.setJob('job_1', { status: 'running', progress: 19 })
    await openJobs(page)
    await expect(jobRow(page).getByText('In progress')).toBeVisible()

    await page.getByRole('button', { name: CANCEL_BUTTON }).click()

    await expect(jobRow(page).getByRole('status')).toHaveText(
      'Cancel request received',
    )
    await expect(jobRow(page).getByText('Cancelled')).toBeVisible()
    await expect(jobRow(page).getByText('Stopped at 19%')).toBeVisible()
    await expect(page.getByRole('button', { name: CANCEL_BUTTON })).toHaveCount(
      0,
    )
    expect(status.cancelRequests).toEqual(['job_1'])
  })

  test('jobs page on a phone @touch-only', async ({ page }) => {
    status.setJob('job_1', { status: 'running', progress: 42 })
    await createJob(page)
    await openJobs(page)

    await expect(jobRow(page).getByText('42%')).toBeVisible()
    await expect(
      page.getByRole('progressbar', { name: 'Job progress' }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: CANCEL_BUTTON }),
    ).toBeVisible()
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})
