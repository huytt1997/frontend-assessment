import { expect, test } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'
import { installMockBackend, type MockBackend } from './support/mockBackend'
import { installFrameMock, type FrameMock } from './support/mockFrames'
import { swipe } from './support/touch'

// Mock fixture: ast_00007 is "Linen chair 0007"; the newest card is ast_00150, "Ash chair 0150".
const PRODUCT_ID = 'ast_00007'
const NEWEST_NAME = 'Ash chair 0150'
const FRAME_COUNT = 36
const ANGLE_STEP = 10
// 8 px of drag per frame (src/components/product/spinMath.ts), so 80 px is 10 frames: 100°.
const DRAG_PX_PER_FRAME = 8
const SWIPE_PX = 80
const FAILED_FRAMES = [2, 7]
const FAILED_TEXT = `${FAILED_FRAMES.length} of ${FRAME_COUNT} views could not be loaded`
const RESOURCE_ERROR = 'Failed to load resource'

const angleText = (index: number) => `${index * ANGLE_STEP}°`

// Intentionally failing requests (404, 500) log "Failed to load resource" in Chromium. Any other
// console error still fails the test through the afterEach check.
function takeResourceErrorsOnly(errors: string[]): void {
  expect(errors.every((text) => text.includes(RESOURCE_ERROR))).toBe(true)
  errors.splice(0, errors.length)
}

test.describe('product page', () => {
  let consoleErrors: string[] = []
  let mock: MockBackend
  let frames: FrameMock

  test.beforeEach(async ({ page }) => {
    consoleErrors = collectConsoleErrors(page)
    mock = await installMockBackend(page)
    frames = await installFrameMock(page)
  })

  test.afterEach(() => {
    expect(consoleErrors).toEqual([])
    expect(mock.unhandled).toEqual([])
  })

  test('deep link shows the id and the viewer', async ({ page }) => {
    await page.goto(`/products/${PRODUCT_ID}`)

    await expect(
      page.getByRole('heading', { level: 1, name: `Product ${PRODUCT_ID}` }),
    ).toBeVisible()
    await expect(
      page.getByRole('slider', { name: 'Rotation angle' }),
    ).toBeVisible()
  })

  test('unknown product shows not found', async ({ page }) => {
    await page.goto('/products/ast_99999')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Product not found' }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Browse the catalog' }),
    ).toBeVisible()
    takeResourceErrorsOnly(consoleErrors)
  })

  test('opens from the catalog', async ({ page }) => {
    await page.goto('/')
    const newest = page.locator('ul[aria-label="Products"] > li').first()
    await newest.getByRole('link').click()

    await expect(
      page.getByRole('heading', { level: 1, name: NEWEST_NAME }),
    ).toBeVisible()
  })

  test('all 36 angles are reachable', async ({ page }) => {
    await page.goto(`/products/${PRODUCT_ID}`)
    const slider = page.getByRole('slider', { name: 'Rotation angle' })
    await expect(slider).toBeVisible()
    await slider.focus()
    await expect(page.getByText(angleText(0), { exact: true })).toBeVisible()

    for (let index = 1; index < FRAME_COUNT; index += 1) {
      await page.keyboard.press('ArrowRight')
      await expect(
        page.getByText(angleText(index), { exact: true }),
      ).toBeVisible()
    }
  })

  test('failed frames can be retried', async ({ page }) => {
    frames.fail(FAILED_FRAMES)
    await page.goto(`/products/${PRODUCT_ID}`)
    await expect(page.getByText(FAILED_TEXT)).toBeVisible()
    takeResourceErrorsOnly(consoleErrors)

    frames.restore()
    await page.getByRole('button', { name: 'Retry' }).click()

    await expect(page.getByText(FAILED_TEXT)).toHaveCount(0)
  })

  test('swipe rotates @touch-only', async ({ page }) => {
    await page.goto(`/products/${PRODUCT_ID}`)
    const stage = page.getByRole('img', { name: /viewed at 0°/ })
    await expect(stage).toBeVisible()
    const box = await stage.boundingBox()
    if (!box) throw new Error('stage has no layout box')
    const y = box.y + box.height / 2
    const startX = box.x + box.width * 0.7

    await swipe(page, { x: startX, y }, { x: startX - SWIPE_PX, y })

    await expect(
      page.getByText(angleText(SWIPE_PX / DRAG_PX_PER_FRAME), { exact: true }),
    ).toBeVisible()
  })
})
