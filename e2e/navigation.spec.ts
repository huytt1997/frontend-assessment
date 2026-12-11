import { expect, test } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'

// Served by `pnpm preview` (see playwright.config.ts); the e2e suite runs against the production build.
test.describe('navigation', () => {
  let consoleErrors: string[] = []

  test.beforeEach(({ page }) => {
    consoleErrors = collectConsoleErrors(page)
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
  })

  test('navigates between pages', async ({ page }) => {
    await page.goto('/')
    const mainNav = page.getByRole('navigation', { name: 'Main' })

    await mainNav.getByRole('link', { name: 'Components' }).click()
    await expect(page).toHaveURL(/\/components$/)
    await page.getByRole('link', { name: 'Button', exact: true }).click()

    await expect(page).toHaveURL(/\/components\/button$/)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Button' }),
    ).toBeVisible()
    await expect(
      page
        .getByRole('navigation', { name: 'Breadcrumb' })
        .getByRole('link', { name: 'Components' }),
    ).toBeVisible()
  })

  test('deep routes survive reload', async ({ page }) => {
    await page.goto('/components/button')
    await page.reload()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Button' }),
    ).toBeVisible()

    await page.goto('/examples/data')
    await page.reload()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Data example' }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Ada Example' }),
    ).toBeVisible()
  })

  test('unknown route shows not found', async ({ page }) => {
    await page.goto('/no-such-page')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeVisible()
  })

  test('data example loads fixture', async ({ page }) => {
    await page.goto('/examples/data')

    await expect(
      page.getByRole('heading', { level: 3, name: 'Ada Example' }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Grace Sample' }),
    ).toBeVisible()
  })
})
