import { expect, test, type Locator, type Page } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'
import { installMockBackend, type MockBackend } from './support/mockBackend'
import { installFrameMock } from './support/mockFrames'
import { pagePinch, pinch, swipe } from './support/touch'

const PRODUCT_ID = 'ast_00007'
// One pinch of 100 px to 200 px apart is a factor of 2: 200%.
const PINCH_START_PX = 100
const PINCH_END_PX = 200
const PAGE_PINCH_SCALE = 2
const SWIPE_PX = 60
const HALF = 0.5

const zoomLabel = (percent: number) => `Zoom ${percent}%`

async function centreOf(locator: Locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error('element has no layout box')
  return { x: box.x + box.width * HALF, y: box.y + box.height * HALF, box }
}

const transformOf = (stage: Locator) =>
  stage.evaluate((element) => (element as HTMLCanvasElement).style.transform)

const visualScale = (page: Page) =>
  page.evaluate(() => window.visualViewport?.scale ?? 1)

test.describe('360 viewer zoom and gestures', () => {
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

  test('zoom buttons, keys and ctrl+wheel', async ({ page }) => {
    await page.goto(`/products/${PRODUCT_ID}`)
    const stage = page.getByRole('img', { name: /viewed at 0°/ })
    await expect(stage).toBeVisible()

    await page.getByRole('button', { name: 'Zoom in' }).click()
    await expect(page.getByText(zoomLabel(150), { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Zoom out' }).click()
    await expect(page.getByText(zoomLabel(100), { exact: true })).toBeVisible()

    await stage.focus()
    await page.keyboard.press('+')
    await expect(page.getByText(zoomLabel(150), { exact: true })).toBeVisible()
    await page.keyboard.press('0')
    await expect(page.getByText(zoomLabel(100), { exact: true })).toBeVisible()

    const { x, y } = await centreOf(stage)
    await page.mouse.move(x, y)
    await page.keyboard.down('Control')
    await page.mouse.wheel(0, -100)
    await page.keyboard.up('Control')
    await expect(page.getByText(zoomLabel(110), { exact: true })).toBeVisible()
  })

  test('pinch zooms the viewer @touch-only', async ({ page }) => {
    await page.goto(`/products/${PRODUCT_ID}`)
    const stage = page.getByRole('img', { name: /viewed at 0°/ })
    await expect(stage).toBeVisible()
    const centre = await centreOf(stage)

    await pinch(page, centre, PINCH_START_PX, PINCH_END_PX)

    await expect(
      page.getByText(zoomLabel(PAGE_PINCH_SCALE * 100), { exact: true }),
    ).toBeVisible()
    expect(await visualScale(page)).toBe(1)

    const zoomedTransform = await transformOf(stage)
    await swipe(page, centre, { x: centre.x - SWIPE_PX, y: centre.y })
    await expect.poll(() => transformOf(stage)).not.toBe(zoomedTransform)
  })

  test('page surfaces allow browser gestures @touch-only', async ({ page }) => {
    await page.goto(`/products/${PRODUCT_ID}`)
    const stage = page.getByRole('img', { name: /viewed at 0°/ })
    await expect(stage).toBeVisible()

    for (const selector of ['html', 'body', 'main']) {
      await expect(page.locator(selector)).toHaveCSS('touch-action', 'auto')
    }
    await expect(stage).toHaveCSS('touch-action', 'pan-y')

    await page.getByRole('button', { name: 'Zoom in' }).click()
    await expect(stage).toHaveCSS('touch-action', 'none')
  })

  test('vertical swipe over the viewer scrolls the page @touch-only', async ({
    page,
  }) => {
    await page.goto(`/products/${PRODUCT_ID}`)
    const stage = page.getByRole('img', { name: /viewed at 0°/ })
    await expect(stage).toBeVisible()
    const { x, y, box } = await centreOf(stage)
    const scrollBefore = await page.evaluate(() => window.scrollY)

    await swipe(
      page,
      { x, y: y + box.height * HALF * HALF },
      { x, y: y - box.height * HALF * HALF },
    )

    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(scrollBefore)
    await expect(page.getByText('0°', { exact: true })).toBeVisible()
  })

  test('page pinch-zoom works outside the viewer @touch-only', async ({
    page,
  }) => {
    await page.goto(`/products/${PRODUCT_ID}`)
    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toBeVisible()
    const centre = await centreOf(heading)

    await pagePinch(page, centre, PAGE_PINCH_SCALE)

    await expect.poll(() => visualScale(page)).toBeGreaterThan(1)
  })
})
