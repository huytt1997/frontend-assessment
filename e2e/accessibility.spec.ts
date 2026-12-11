import { expect, test, type Locator, type Page } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'
import { installMockBackend, type MockBackend } from './support/mockBackend'

// Viewports: the phone width is below Tailwind's md breakpoint, the desktop width above it.
const PHONE_VIEWPORT = { width: 375, height: 800 }
const DESKTOP_VIEWPORT = { width: 1280, height: 800 }
// Upper bound on Tab presses before a walkthrough gives up, so a missing stop fails fast.
const MAX_TAB_PRESSES = 40
const JOBS_TITLE = 'Jobs · Phiro Furniture Catalog'

// Presses Tab until `target` is the focused element. Uses only the keyboard, as a user would.
async function tabTo(page: Page, target: Locator): Promise<void> {
  for (let press = 0; press < MAX_TAB_PRESSES; press += 1) {
    if (await target.evaluate((el) => el === document.activeElement)) return
    await page.keyboard.press('Tab')
  }
  throw new Error(
    `focus did not reach target after ${MAX_TAB_PRESSES} Tab presses`,
  )
}

test.describe('accessibility', () => {
  let consoleErrors: string[] = []
  let mock: MockBackend

  test.beforeEach(async ({ page }) => {
    consoleErrors = collectConsoleErrors(page)
    mock = await installMockBackend(page)
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
    expect(mock.unhandled).toEqual([])
  })

  test.describe('responsive navigation', () => {
    test('mobile menu navigation @touch-only', async ({ page }) => {
      await page.setViewportSize(PHONE_VIEWPORT)
      await page.goto('/')
      const menuButton = page.getByRole('button', { name: 'Menu' })
      const mobileNav = page.getByRole('navigation', { name: 'Mobile' })

      await expect(menuButton).toBeVisible()
      await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden()
      await expect(mobileNav).toBeHidden()

      await menuButton.click()
      await expect(menuButton).toHaveAttribute('aria-expanded', 'true')
      await expect(mobileNav).toBeVisible()

      await mobileNav.getByRole('link', { name: 'Jobs' }).click()
      await expect(page).toHaveURL(/\/jobs$/)
      await expect(
        page.getByRole('heading', { level: 1, name: 'Jobs' }),
      ).toBeVisible()
      await expect(mobileNav).toBeHidden()
      await expect(menuButton).toHaveAttribute('aria-expanded', 'false')

      // Escape closes the reopened menu and returns focus to its toggle.
      await menuButton.click()
      await expect(mobileNav).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(mobileNav).toBeHidden()
      await expect(menuButton).toBeFocused()
    })

    test('desktop inline navigation', async ({ page }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      await page.goto('/')

      const mainNav = page.getByRole('navigation', { name: 'Main' })
      await expect(mainNav).toBeVisible()
      await expect(mainNav.getByRole('link', { name: 'Jobs' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden()
    })
  })

  test.describe('keyboard patterns', () => {
    test('skip link', async ({ page }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      await page.goto('/')
      const skipLink = page.getByRole('link', { name: 'Skip to main content' })

      await page.keyboard.press('Tab')
      await expect(skipLink).toBeFocused()
      await expect(skipLink).toBeVisible()

      await page.keyboard.press('Enter')
      await expect(page.locator('#main-content')).toBeFocused()
    })

    test('keyboard walkthrough', async ({ page }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      await page.goto('/')
      const mainNav = page.getByRole('navigation', { name: 'Main' })

      // Nav link reached by Tab, activated by Enter, moves focus into <main>.
      await tabTo(page, mainNav.getByRole('link', { name: 'Jobs' }))
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/jobs$/)
      await expect(page.locator('#main-content')).toBeFocused()
      await expect(page).toHaveTitle(JOBS_TITLE)
    })
  })
})
