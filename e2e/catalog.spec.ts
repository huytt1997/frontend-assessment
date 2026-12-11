import { expect, test, type Page } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'
import { installMockBackend, type MockBackend } from './support/mockBackend'
import { installFrameMock } from './support/mockFrames'

// Mock fixture: 150 assets in pages of 48 (48, 96, 144, 150). See e2e/support/mockBackend.ts.
const TOTAL_ASSETS = 150
const CARDS = 'ul[aria-label="Products"] > li'
const END_OF_LIST = `You've seen all ${TOTAL_ASSETS} products`

// Scrolls down until the end-of-list message shows; each scroll loads the next page.
async function scrollToEnd(page: Page): Promise<void> {
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(page.getByText(END_OF_LIST)).toBeVisible({ timeout: 500 })
  }).toPass({ timeout: 15_000 })
}

// Distinct card left edges among the first `count` cards: the column count.
function distinctLefts(page: Page, count: number): Promise<number> {
  return page.locator(CARDS).evaluateAll((items, limit) => {
    const lefts = items
      .slice(0, limit)
      .map((item) => Math.round(item.getBoundingClientRect().left))
    return new Set(lefts).size
  }, count)
}

// Columns follow getCatalogLayout: 2 below 640 px, 3 below 1024 px, 6 from 1200 px.
const columnsFor = (width: number) => (width < 640 ? 2 : width < 1024 ? 3 : 6)

test.describe('catalog', () => {
  let consoleErrors: string[] = []
  let mock: MockBackend
  test.beforeEach(async ({ page }) => {
    consoleErrors = collectConsoleErrors(page)
    mock = await installMockBackend(page)
    await installFrameMock(page)
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
    expect(mock.unhandled).toEqual([])
  })

  test('shows at least 10 products on a PC screen', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(CARDS).first()).toBeVisible()

    const fullyVisible = await page.locator(CARDS).evaluateAll(
      (items) =>
        items.filter((item) => {
          const box = item.getBoundingClientRect()
          return box.top >= 0 && box.bottom <= window.innerHeight
        }).length,
    )
    expect(fullyVisible).toBeGreaterThanOrEqual(10)
  })

  test('infinite scroll loads every page then stops', async ({ page }) => {
    await page.goto('/')

    await scrollToEnd(page)

    expect(mock.assetRequests.map((params) => params.get('cursor'))).toEqual([
      null,
      '48',
      '96',
      '144',
    ])
  })

  test('search via the URL', async ({ page }) => {
    await page.goto('/?q=Stella')

    await expect(
      page.getByRole('searchbox', { name: 'Search products by name' }),
    ).toHaveValue('Stella')
    await expect(page.getByText(/results for “Stella”/)).toBeVisible()
    expect(mock.assetRequests.length).toBeGreaterThan(0)
    expect(
      mock.assetRequests.every((params) => params.get('q') === 'Stella'),
    ).toBe(true)
  })

  test('images load lazily', async ({ page }) => {
    const imageRequests: string[] = []
    page.on('request', (request) => {
      if (request.url().includes('/img/assets/'))
        imageRequests.push(request.url())
    })
    await page.goto('/')
    await expect(page.locator(CARDS).first()).toBeVisible()
    await page.waitForLoadState('networkidle')

    expect(imageRequests.length).toBeGreaterThan(0)
    expect(imageRequests.length).toBeLessThanOrEqual(36)
  })

  test('back from a product restores the scroll position', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(CARDS).first()).toBeVisible()
    await page.evaluate(() => window.scrollTo(0, 1200))

    // Reads the scroll position and clicks a visible card in one step, so layout that settles
    // between the two cannot move the card or the saved position.
    const clicked = await page.evaluate((selector) => {
      const link = [
        ...document.querySelectorAll<HTMLAnchorElement>(selector),
      ].find((anchor) => {
        const box = anchor.getBoundingClientRect()
        return box.top > 0 && box.bottom < window.innerHeight
      })
      if (link === undefined) return null
      const scrollY = window.scrollY
      link.click()
      return { scrollY, href: link.getAttribute('href') }
    }, 'ul[aria-label="Products"] li a')
    expect(clicked).not.toBeNull()
    const savedY = clicked?.scrollY ?? 0

    await expect(page).toHaveURL(/\/products\//)
    await page.goBack()

    await expect(page).toHaveURL(/\/$/)
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThanOrEqual(savedY - 50)
    expect(await page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(
      savedY + 50,
    )
    await expect(page.locator(`a[href="${clicked?.href}"]`)).toBeInViewport()
  })

  test('phone layout @touch-only', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator(CARDS).first()).toBeVisible()

    const columns = columnsFor(page.viewportSize()?.width ?? 0)
    expect(await distinctLefts(page, columns * 2)).toBe(columns)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false)

    await scrollToEnd(page)
    expect(mock.assetRequests.length).toBeGreaterThan(1)
  })
})
