import { expect, test } from '@playwright/test'
import { collectConsoleErrors } from './consoleErrors'

const PREVIEW_PAGE = '/components/image-preview'
const CANVAS_PAGE = '/components/canvas-image-viewer'
const CANVAS_NAME = 'Sunset over the hills'
const ZOOM_LABEL = /^Zoom \d+%$/

test.describe('image viewer', () => {
  test('preview opens from grid and restores focus', async ({ page }) => {
    const errors = collectConsoleErrors(page)
    await page.goto(PREVIEW_PAGE)

    const tile = page.getByRole('button', { name: 'Ocean 3' })
    await tile.click()
    const dialog = page.getByRole('dialog')
    await expect(page.getByRole('dialog', { name: 'Ocean 3' })).toBeVisible()
    await expect(dialog.getByText('3 of 6')).toBeVisible()

    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('dialog', { name: 'Forest 4' })).toBeVisible()
    await expect(dialog.getByText('4 of 6')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(tile).toBeFocused()
    expect(errors).toEqual([])
  })

  test('canvas viewer zooms with the button and paints the canvas', async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page)
    await page.goto(CANVAS_PAGE)

    const canvas = page.getByRole('img', { name: CANVAS_NAME })
    const zoom = page.getByText(ZOOM_LABEL)
    await expect(zoom).toBeVisible()
    const fitLabel = await zoom.innerText()

    await page.getByRole('button', { name: 'Zoom in' }).click()
    await expect(zoom).not.toHaveText(fitLabel)

    const painted = await canvas.evaluate((node: HTMLCanvasElement) => {
      const context = node.getContext('2d')
      if (!context) return 0
      const { data } = context.getImageData(0, 0, node.width, node.height)
      let count = 0
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 0) count += 1
      }
      return count
    })
    expect(painted).toBeGreaterThan(0)
    expect(errors).toEqual([])
  })

  test('canvas viewer zooms and pans from the keyboard and wheel', async ({
    page,
  }) => {
    await page.goto(CANVAS_PAGE)
    const canvas = page.getByRole('img', { name: CANVAS_NAME })
    const zoom = page.getByText(ZOOM_LABEL)
    const fitLabel = await zoom.innerText()

    await canvas.focus()
    await page.keyboard.press('+')
    await expect(zoom).not.toHaveText(fitLabel)
    const zoomedLabel = await zoom.innerText()

    await page.keyboard.press('ArrowLeft')
    await expect(zoom).toHaveText(zoomedLabel)

    await page.keyboard.press('0')
    await expect(zoom).toHaveText(fitLabel)

    await canvas.hover()
    await page.mouse.wheel(0, -100)
    await expect(zoom).not.toHaveText(fitLabel)
  })
})
