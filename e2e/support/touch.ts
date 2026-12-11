import type { Page } from '@playwright/test'

export type TouchPoint = { x: number; y: number }

const DEFAULT_STEPS = 10

// Swipes with real touch events over CDP. Playwright's mouse API sends mouse events only, so a
// touch-only behaviour (pointer type touch, touch-action) needs this. Chromium only.
export async function swipe(
  page: Page,
  from: TouchPoint,
  to: TouchPoint,
  steps = DEFAULT_STEPS,
): Promise<void> {
  const session = await page.context().newCDPSession(page)
  try {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [from],
    })
    for (let step = 1; step <= steps; step += 1) {
      const progress = step / steps
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [
          {
            x: from.x + (to.x - from.x) * progress,
            y: from.y + (to.y - from.y) * progress,
          },
        ],
      })
    }
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
  } finally {
    await session.detach()
  }
}
