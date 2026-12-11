import type { Page } from '@playwright/test'
import { E2E_API_BASE } from './mockBackend'

// 360-viewer fixture, layered over installMockBackend. GET /api/products/{id}/frames answers 36
// frames for the known asset ids (ast_00001 to ast_00150) and 404 otherwise. Frame images
// answer 500 for the indexes passed to fail(). Install this after installMockBackend, so these
// routes are matched first and everything else falls through to the backend mock.

const FRAME_COUNT = 36
const FRAME_ANGLE_STEP = 10
const FRAME_SIZE = 1920
const KNOWN_PRODUCTS = 150
const OK_STATUS = 200
const NOT_FOUND_STATUS = 404
const SERVER_ERROR_STATUS = 500
const CORS_HEADERS = { 'access-control-allow-origin': '*' }
const FRAMES_PATH = /^\/api\/products\/([^/]+)\/frames$/
const FRAME_IMAGE_PATH = /^\/img\/frames\/[^/]+\/(\d+)\.png$/

export type FrameMock = {
  // Frame images with these indexes answer 500 until restore().
  fail: (indexes: number[]) => void
  restore: () => void
}

function jsonAnswer(status: number, body: unknown) {
  return {
    status,
    contentType: 'application/json',
    headers: CORS_HEADERS,
    body: JSON.stringify(body),
  }
}

// Mirrors GET /api/products/{id}/frames: 36 frames, 10 degrees apart, for a known id.
function framesAnswer(productId: string) {
  const serial = Number(/^ast_(\d{5})$/.exec(productId)?.[1])
  if (!(serial >= 1 && serial <= KNOWN_PRODUCTS)) {
    return jsonAnswer(NOT_FOUND_STATUS, {
      error: { code: 'not_found', message: `unknown product ${productId}` },
    })
  }
  const frames = Array.from({ length: FRAME_COUNT }, (_, index) => ({
    index,
    angle: index * FRAME_ANGLE_STEP,
    url: `/img/frames/${productId}/${index}.png`,
    width: FRAME_SIZE,
    height: FRAME_SIZE,
  }))
  return jsonAnswer(OK_STATUS, { product_id: productId, frames })
}

export async function installFrameMock(page: Page): Promise<FrameMock> {
  let failing = new Set<number>()

  await page.route(`${E2E_API_BASE}/**`, async (route) => {
    const request = route.request()
    if (request.method() !== 'GET') return route.fallback()
    const { pathname } = new URL(request.url())
    const frames = FRAMES_PATH.exec(pathname)
    if (frames?.[1]) return route.fulfill(framesAnswer(frames[1]))
    const image = FRAME_IMAGE_PATH.exec(pathname)
    if (image && failing.has(Number(image[1]))) {
      return route.fulfill({ status: SERVER_ERROR_STATUS })
    }
    return route.fallback()
  })

  return {
    fail: (indexes) => {
      failing = new Set(indexes)
    },
    restore: () => {
      failing = new Set()
    },
  }
}
