import { describe, expect, it } from 'vitest'
import {
  MAX_ZOOM,
  MIN_ZOOM,
  ZOOM_IDENTITY,
  clampToStage,
  formatZoom,
  panWithin,
  zoomAround,
} from './zoomPan'

const STAGE = { width: 400, height: 400 }

describe('zoomAround', () => {
  it('keeps the focal point under the pointer', () => {
    const zoomed = zoomAround(ZOOM_IDENTITY, 2, { x: 100, y: 0 }, STAGE)

    expect(zoomed.scale).toBe(2)
    expect(zoomed.x).toBe(-100)
    expect(zoomed.y).toBe(0)
  })

  it('clamps a factor below MIN_ZOOM back to the identity translation', () => {
    const zoomed = zoomAround(ZOOM_IDENTITY, 0.5, { x: 120, y: -40 }, STAGE)

    expect(zoomed).toEqual(ZOOM_IDENTITY)
  })

  it('never exceeds MAX_ZOOM', () => {
    const zoomed = zoomAround(
      { scale: 3, x: 0, y: 0 },
      10,
      { x: 0, y: 0 },
      STAGE,
    )

    expect(zoomed.scale).toBe(MAX_ZOOM)
  })
})

describe('panWithin', () => {
  it('clamps translation to the stage', () => {
    const zoomed = zoomAround(ZOOM_IDENTITY, 2, { x: 100, y: 0 }, STAGE)
    const panned = panWithin(zoomed, 1000, 0, STAGE)

    // (scale - 1) * width / 2 = 200
    expect(panned.x).toBe(200)
  })

  it('never pans at 100%', () => {
    const panned = panWithin(ZOOM_IDENTITY, 50, 50, STAGE)

    expect(panned).toEqual(ZOOM_IDENTITY)
  })
})

describe('clampToStage', () => {
  it('re-clamps translation after the stage resizes', () => {
    const zoomed = { scale: 2, x: 180, y: -180 }

    const smaller = clampToStage(zoomed, { width: 200, height: 200 })

    // (2 - 1) * 200 / 2 = 100
    expect(smaller.x).toBe(100)
    expect(smaller.y).toBe(-100)
  })

  it('resets translation at MIN_ZOOM so the image is centered', () => {
    const atMin = clampToStage({ scale: MIN_ZOOM, x: 30, y: -30 }, STAGE)

    expect(atMin).toEqual(ZOOM_IDENTITY)
  })
})

describe('formatZoom', () => {
  it('rounds the scale to a whole percentage', () => {
    expect(formatZoom(1)).toBe('100%')
    expect(formatZoom(1.5)).toBe('150%')
    expect(formatZoom(3.375)).toBe('338%')
  })
})
