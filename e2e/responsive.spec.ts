import { expect, test, type Locator, type Page } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'
import { installMockBackend, type MockBackend } from './support/mockBackend'
import { installFrameMock } from './support/mockFrames'
import { installJobMock } from './support/mockJobs'
import {
  installJobStatusMock,
  type JobStatusMock,
} from './support/mockJobStatus'

// Phone, tablet and PC widths, in CSS pixels.
const WIDTHS = [390, 820, 1440] as const
const VIEWPORT_HEIGHT = 900
const FIRST_PRODUCT_PATH = '/products/ast_00001'
const CATALOG_PATH = '/'
const JOBS_PATH = '/jobs'
const BUTTON_NAME = 'Create 360° Product View'
const SEEDED_JOB_ID = 'job_1'
const STORAGE_KEY = 'phiro.trackedJobs'
const SEEDED_AT = '2026-12-11T10:00:00.000Z'

// One queued job in the version 1 localStorage format, so the jobs page has a row to lay out.
const SEEDED_JOBS = {
  version: 1,
  jobs: [
    {
      jobId: SEEDED_JOB_ID,
      status: 'queued',
      progress: 0,
      createdAt: SEEDED_AT,
      error: null,
      productId: 'ast_00150',
      productName: 'Oak Side Table',
      label: 'Oak Side Table (ast_00150)',
      serverState: 'live',
    },
  ],
}

type PageCase = { path: string; primary: (page: Page) => Locator }

const PAGES: PageCase[] = [
  {
    path: CATALOG_PATH,
    primary: (page) => page.getByRole('searchbox'),
  },
  {
    path: FIRST_PRODUCT_PATH,
    primary: (page) => page.getByRole('button', { name: BUTTON_NAME }),
  },
  {
    path: JOBS_PATH,
    primary: (page) =>
      page.getByRole('listitem').filter({ hasText: SEEDED_JOB_ID }),
  },
]

let consoleErrors: string[] = []
let backend: MockBackend
let status: JobStatusMock

test.beforeEach(async ({ page }) => {
  consoleErrors = collectConsoleErrors(page)
  backend = await installMockBackend(page)
  await installFrameMock(page)
  await installJobMock(page)
  status = await installJobStatusMock(page)
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [STORAGE_KEY, JSON.stringify(SEEDED_JOBS)],
  )
})

test.afterEach(() => {
  expect(consoleErrors).toEqual([])
  expect(backend.unhandled).toEqual([])
})

test('pages fit phone, tablet and PC widths @touch', async ({ page }) => {
  // The server must know the seeded job, or its status reads return 404 and the row turns gone.
  status.setJob(SEEDED_JOB_ID, { status: 'queued', progress: 0 })
  for (const { path, primary } of PAGES) {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: VIEWPORT_HEIGHT })
      await page.goto(path)
      await expect(primary(page)).toBeVisible()

      const { scrollWidth, innerWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }))
      expect(
        scrollWidth,
        `${path} at ${width}px overflows`,
      ).toBeLessThanOrEqual(innerWidth)
    }
  }
})
