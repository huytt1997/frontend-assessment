import { expect, test } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'
import {
  E2E_API_BASE,
  installMockBackend,
  type MockBackend,
} from './support/mockBackend'
import { installFrameMock } from './support/mockFrames'

// Served by `pnpm preview` (see playwright.config.ts); the e2e suite runs against the production build.
test.describe('navigation', () => {
  let consoleErrors: string[] = []
  let mock: MockBackend

  test.beforeEach(async ({ page }) => {
    consoleErrors = collectConsoleErrors(page)
    mock = await installMockBackend(page)
    // The product detail page fetches /api/products/<id>/frames; ast_00001 needs the frame
    // fixture to load instead of the backend's catch-all 404.
    await installFrameMock(page)
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
    expect(mock.unhandled).toEqual([])
  })

  test('navigates between Catalog and Jobs', async ({ page }) => {
    await page.goto('/')
    const mainNav = page.getByRole('navigation', { name: 'Main' })

    await expect(
      page.getByRole('banner').getByText('Phiro Furniture Catalog', {
        exact: true,
      }),
    ).toBeVisible()
    await expect(mainNav.getByRole('link')).toHaveCount(2)
    await expect(
      mainNav.getByRole('link', { name: 'Catalog' }),
    ).toHaveAttribute('aria-current', 'page')

    await mainNav.getByRole('link', { name: 'Jobs' }).click()

    await expect(page).toHaveURL(/\/jobs$/)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Jobs' }),
    ).toBeVisible()
    await expect(mainNav.getByRole('link', { name: 'Jobs' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(
      mainNav.getByRole('link', { name: 'Catalog' }),
    ).not.toHaveAttribute('aria-current')
  })

  test('deep routes survive reload @touch', async ({ page }) => {
    await page.goto('/jobs')
    await page.reload()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Jobs' }),
    ).toBeVisible()

    await page.goto('/products/ast_00001')
    await page.reload()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Product ast_00001' }),
    ).toBeVisible()
  })

  test('unknown route shows not found @touch', async ({ page }) => {
    await page.goto('/no-such-page')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeVisible()
  })
})

// This test makes an unmocked call on purpose, and Chromium logs that 404 as a console error,
// so it does not use the console-error collector.
test.describe('mock backend', () => {
  test('mock backend rejects unknown API calls', async ({ page }) => {
    const mock = await installMockBackend(page)
    await page.goto('/')

    const status = await page.evaluate(
      async (url) => (await fetch(url)).status,
      `${E2E_API_BASE}/api/nope`,
    )

    expect(status).toBe(404)
    expect(mock.unhandled).toEqual(['GET /api/nope'])
  })
})
