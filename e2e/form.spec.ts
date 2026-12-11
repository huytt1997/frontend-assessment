import { expect, test } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'

// Served by `pnpm preview` (see playwright.config.ts). Fills and submits the contact form
// using only the keyboard after the nav link opens the page.
test.describe('form example', () => {
  let consoleErrors: string[] = []

  test.beforeEach(({ page }) => {
    consoleErrors = collectConsoleErrors(page)
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
  })

  test('fills and submits with keyboard', async ({ page }) => {
    await page.goto('/')
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Form example' })
      .click()
    await expect(page).toHaveURL(/\/examples\/form$/)

    await page.getByLabel('Name').focus()
    await page.keyboard.type('Ada Example')
    await page.keyboard.press('Tab')
    await page.keyboard.type('ada@example.com')
    await page.keyboard.press('Tab')
    // Native select: typing a letter picks the matching option ("Support") without opening it.
    await page.keyboard.type('s')
    await page.keyboard.press('Tab')
    // Native radio group: the first Tab stop is "Low"; ArrowDown checks "Normal".
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Tab')
    await page.keyboard.type('Please check my order status.')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')

    await expect(page.getByRole('status')).toContainText('Request sent')
    await expect(page.getByLabel('Name')).toHaveValue('')
  })

  test('the route survives reload', async ({ page }) => {
    await page.goto('/examples/form')
    await page.reload()

    await expect(
      page.getByRole('heading', { level: 1, name: 'Form example' }),
    ).toBeVisible()
    await expect(page).toHaveURL(/\/examples\/form$/)
  })
})
