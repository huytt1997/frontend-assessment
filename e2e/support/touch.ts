import type { Page } from '@playwright/test'

export type TouchPoint = { x: number; y: number; id?: number }

const DEFAULT_STEPS = 10
const FIRST_FINGER = 0
const SECOND_FINGER = 1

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

// Two fingers side by side on a horizontal line through `center`, moving their distance from
// `startDistance` to `endDistance` CSS pixels apart. The app sees a pinch on its own pointers.
export async function pinch(
  page: Page,
  center: TouchPoint,
  startDistance: number,
  endDistance: number,
  steps = DEFAULT_STEPS,
): Promise<void> {
  const session = await page.context().newCDPSession(page)
  const fingers = (distance: number): TouchPoint[] => [
    { id: FIRST_FINGER, x: center.x - distance / 2, y: center.y },
    { id: SECOND_FINGER, x: center.x + distance / 2, y: center.y },
  ]
  try {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: fingers(startDistance),
    })
    for (let step = 1; step <= steps; step += 1) {
      const progress = step / steps
      const distance = startDistance + (endDistance - startDistance) * progress
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: fingers(distance),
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

// The browser's own page pinch-zoom, synthesized at `center`. It changes visualViewport.scale and
// must work anywhere the viewer does not take the gesture.
export async function pagePinch(
  page: Page,
  center: TouchPoint,
  scaleFactor: number,
): Promise<void> {
  const session = await page.context().newCDPSession(page)
  try {
    await session.send('Input.synthesizePinchGesture', {
      x: center.x,
      y: center.y,
      scaleFactor,
      gestureSourceType: 'touch',
    })
  } finally {
    await session.detach()
  }
}
