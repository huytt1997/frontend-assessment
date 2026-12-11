import { expect, test, type Page } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'

const HOME_PAGE = '/'
const HOME_HEADING = 'React Starter Kit'
const SHORTCUTS_PAGE = '/components/shortcuts'
const HELP_NAME = 'Keyboard shortcuts'
const SEARCH_NAME = 'Search projects'
const NOTICE_TEXT = 'Shift+N was pressed.'
const FOCUS_TAB_PRESSES = 4

// Shortcuts register after the app and the lazy demo mount, so wait for the page first.
async function openDemo(page: Page) {
  await page.goto(SHORTCUTS_PAGE)
  await expect(page.getByRole('searchbox', { name: SEARCH_NAME })).toBeVisible()
}

// mod+k is Meta on Mac and Ctrl elsewhere, so the spec asks the browser which one applies.
async function modifierKey(page: Page): Promise<string> {
  const isMac = await page.evaluate(() => /mac/i.test(navigator.platform))
  return isMac ? 'Meta' : 'Control'
}

test.describe('keyboard shortcuts', () => {
  test('opens help with question mark', async ({ page }) => {
    const errors = collectConsoleErrors(page)
    await page.goto(HOME_PAGE)
    await expect(
      page.getByRole('heading', { name: HOME_HEADING }),
    ).toBeVisible()

    await page.keyboard.press('?')
    const dialog = page.getByRole('dialog', { name: HELP_NAME })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('Show keyboard shortcuts')).toBeVisible()

    // Focus stays inside the dialog while Tab moves through it.
    for (let press = 0; press < FOCUS_TAB_PRESSES; press += 1) {
      await page.keyboard.press('Tab')
      const inside = await dialog.evaluate((node) =>
        node.contains(document.activeElement),
      )
      expect(inside).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    expect(errors).toEqual([])
  })

  test('demo shortcut works', async ({ page }) => {
    const errors = collectConsoleErrors(page)
    await openDemo(page)

    await page.locator('body').click({ position: { x: 1, y: 1 } })
    await page.keyboard.press(`${await modifierKey(page)}+k`)
    await expect(
      page.getByRole('searchbox', { name: SEARCH_NAME }),
    ).toBeFocused()

    await page.locator('body').click({ position: { x: 1, y: 1 } })
    await page.keyboard.press('Shift+N')
    await expect(page.getByText(NOTICE_TEXT)).toBeVisible()
    expect(errors).toEqual([])
  })

  test('ignored while typing', async ({ page }) => {
    const errors = collectConsoleErrors(page)
    await openDemo(page)

    const search = page.getByRole('searchbox', { name: SEARCH_NAME })
    await search.click()
    await page.keyboard.press('?')

    await expect(search).toHaveValue('?')
    await expect(page.getByRole('dialog', { name: HELP_NAME })).toBeHidden()
    expect(errors).toEqual([])
  })
})
