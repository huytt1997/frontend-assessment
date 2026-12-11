import { expect, test, type Page } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'
import { installMockBackend, type MockBackend } from './support/mockBackend'
import { installFrameMock } from './support/mockFrames'
import { installJobMock, type JobMock } from './support/mockJobs'
import {
  installJobStatusMock,
  type JobStatusMock,
} from './support/mockJobStatus'

// Mock fixture: ast_00150 is the newest asset, on the first catalog page: "Ash chair 0150".
const NEWEST_ID = 'ast_00150'
const NEWEST_NAME = 'Ash chair 0150'
const BUTTON_NAME = 'Create 360° Product View'
const STORAGE_KEY = 'phiro.trackedJobs'
const CREATED_JOB_ID = 'job_1'
const ACCEPTED_TEXT = 'Request accepted. Job job_1 is queued.'
const RETRY_AFTER_SECONDS = 5
const SLOW_MS = 1000
const RESOURCE_ERROR = 'Failed to load resource'

// Intentionally failing requests (429, 500) log "Failed to load resource" in Chromium.
function takeResourceErrorsOnly(errors: string[]): void {
  expect(errors.every((text) => text.includes(RESOURCE_ERROR))).toBe(true)
  errors.splice(0, errors.length)
}

// Reaches the newest product through the catalog, so its name is cached and the label has it.
async function openNewestProduct(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('link', { name: new RegExp(NEWEST_NAME) }).click()
  await expect(page).toHaveURL(`/products/${NEWEST_ID}`)
}

test.describe('create a 360 product view job', () => {
  let consoleErrors: string[] = []
  let backend: MockBackend
  let jobs: JobMock
  let status: JobStatusMock

  test.beforeEach(async ({ page }) => {
    consoleErrors = collectConsoleErrors(page)
    backend = await installMockBackend(page)
    await installFrameMock(page)
    jobs = await installJobMock(page)
    // The app opens a status stream for each accepted job, so the status routes must answer it.
    status = await installJobStatusMock(page)
    status.setJob(CREATED_JOB_ID, { status: 'queued', progress: 0 })
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
    expect(backend.unhandled).toEqual([])
  })

  test('creates a job and keeps it across reload', async ({ page }) => {
    await openNewestProduct(page)

    await page.getByRole('button', { name: BUTTON_NAME }).click()

    await expect(page.getByText(ACCEPTED_TEXT)).toBeVisible()
    expect(jobs.posts).toEqual([{ label: `${NEWEST_NAME} (${NEWEST_ID})` }])
    await page.reload()
    const stored = await page.evaluate(
      (key) => localStorage.getItem(key),
      STORAGE_KEY,
    )
    expect(JSON.parse(stored ?? 'null')).toMatchObject({
      version: 1,
      jobs: [{ jobId: 'job_1', status: 'queued' }],
    })
  })

  test('the button is disabled while the server is slow', async ({ page }) => {
    jobs.setNext({ delayMs: SLOW_MS })
    await openNewestProduct(page)
    const button = page.getByRole('button', { name: BUTTON_NAME })

    await button.click()

    await expect(button).toBeDisabled()
    await expect(button).toBeEnabled()
    await expect(page.getByText(ACCEPTED_TEXT)).toBeVisible()
  })

  test('shows the rate limit with the retry delay and tracks nothing', async ({
    page,
  }) => {
    jobs.setNext('rate-limited')
    await openNewestProduct(page)

    await page.getByRole('button', { name: BUTTON_NAME }).click()

    await expect(page.getByRole('alert')).toHaveText(
      `The server is busy. Try again in ${RETRY_AFTER_SECONDS} seconds.`,
    )
    await expect(page.getByRole('button', { name: BUTTON_NAME })).toBeEnabled()
    takeResourceErrorsOnly(consoleErrors)
  })

  test('shows a server error and tracks nothing', async ({ page }) => {
    jobs.setNext('server-error')
    await openNewestProduct(page)

    await page.getByRole('button', { name: BUTTON_NAME }).click()

    await expect(page.getByRole('alert')).toContainText(
      'Could not start the job',
    )
    takeResourceErrorsOnly(consoleErrors)
  })

  test('links to the job status page', async ({ page }) => {
    await openNewestProduct(page)

    await page.getByRole('link', { name: 'View job status' }).click()

    await expect(page).toHaveURL('/jobs')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Jobs' }),
    ).toBeVisible()
  })

  test('create a job on a phone @touch', async ({ page }) => {
    await page.goto(`/products/${NEWEST_ID}`)
    const button = page.getByRole('button', { name: BUTTON_NAME })
    await expect(button).toBeVisible()

    await button.click()

    await expect(page.getByText(ACCEPTED_TEXT)).toBeVisible()
  })
})
