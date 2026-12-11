import { expect, test, type Locator, type Page } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'

// Viewports: the phone width is below Tailwind's md breakpoint, the desktop width above it.
const PHONE_VIEWPORT = { width: 375, height: 800 }
const DESKTOP_VIEWPORT = { width: 1280, height: 800 }
// Upper bound on Tab presses before a walkthrough gives up, so a missing stop fails fast.
const MAX_TAB_PRESSES = 40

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

  test.beforeEach(({ page }) => {
    consoleErrors = collectConsoleErrors(page)
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
  })

  test.describe('responsive navigation', () => {
    test('mobile menu navigation', async ({ page }) => {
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

      await mobileNav.getByRole('link', { name: 'Components' }).click()
      await expect(page).toHaveURL(/\/components$/)
      await expect(
        page.getByRole('heading', { level: 1, name: 'Components' }),
      ).toBeVisible()
      await expect(mobileNav).toBeHidden()
      await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    })

    test('desktop inline navigation', async ({ page }) => {
      await page.setViewportSize(DESKTOP_VIEWPORT)
      await page.goto('/')

      await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
      await expect(
        page.getByRole('navigation', { name: 'Main' }).getByRole('link', {
          name: 'Components',
        }),
      ).toBeVisible()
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
      await tabTo(page, mainNav.getByRole('link', { name: 'Components' }))
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/components$/)
      await expect(page.locator('#main-content')).toBeFocused()
      await expect(page).toHaveTitle(/Components · /)

      // Dropdown demo: open with Enter, close with Escape, focus returns to the trigger.
      await tabTo(
        page,
        page.getByRole('link', { name: 'Dropdown', exact: true }),
      )
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/components\/dropdown$/)

      const trigger = page.getByRole('button', { name: 'Actions' })
      await tabTo(page, trigger)
      await page.keyboard.press('Enter')
      await expect(trigger).toHaveAttribute('aria-expanded', 'true')

      await page.keyboard.press('Escape')
      await expect(trigger).toHaveAttribute('aria-expanded', 'false')
      await expect(trigger).toBeFocused()
    })
  })
})
