import { expect, test, type Page } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'

// Served by `pnpm preview` (see playwright.config.ts). Chunk names keep the module name
// (e.g. ButtonDemo-<hash>.js), so a URL pattern selects one lazy demo chunk.
const BUTTON_DEMO_CHUNK = /\/assets\/ButtonDemo-[^/]+\.js$/
const SECTION_ERROR_TITLE = 'This demo could not be shown'

// Aborts every request for `pattern` until the returned `release` is called. Vite's preload
// helper may re-request a failed chunk on its own, so a single aborted request is not enough.
async function failChunkUntilReleased(page: Page, pattern: RegExp) {
  let failing = true
  await page.route(pattern, (route) =>
    failing ? route.abort() : route.continue(),
  )
  return { release: () => (failing = false) }
}

test.describe('lazy loading', () => {
  test('recovers from a failed demo chunk', async ({ page }) => {
    const chunk = await failChunkUntilReleased(page, BUTTON_DEMO_CHUNK)
    await page.goto('/components/button')

    await expect(
      page.getByRole('heading', { level: 2, name: SECTION_ERROR_TITLE }),
    ).toBeVisible()
    // The failure stays inside the demo section; the page chrome keeps working.
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()

    chunk.release()
    await page.getByRole('button', { name: 'Try again' }).click()

    await expect(
      page.getByRole('heading', { level: 2, name: 'Variants' }),
    ).toBeVisible()
  })

  test('switching demos shows the new demo', async ({ page }) => {
    const errors = collectConsoleErrors(page)
    await page.goto('/components/button')
    await expect(
      page.getByRole('heading', { level: 2, name: 'Variants' }),
    ).toBeVisible()

    await page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Components' })
      .click()
    await page.getByRole('link', { name: 'Input', exact: true }).click()

    await expect(
      page.getByRole('heading', { level: 2, name: 'Text input states' }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 2, name: 'Variants' }),
    ).toHaveCount(0)
    expect(errors).toEqual([])
  })
})
