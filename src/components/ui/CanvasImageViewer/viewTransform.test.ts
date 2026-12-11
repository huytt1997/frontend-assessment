import { describe, expect, it } from 'vitest'
import {
  MAX_SCALE,
  MIN_SCALE,
  clampScale,
  fitToView,
  panBy,
  zoomAt,
} from './viewTransform'

describe('viewTransform', () => {
  it('fits landscape and portrait images inside the view and centers them', () => {
    // Landscape 400x200 in a 200x200 view: width limits, so scale 0.5 and vertical centering.
    expect(
      fitToView({ width: 400, height: 200 }, { width: 200, height: 200 }),
    ).toEqual({ scale: 0.5, offsetX: 0, offsetY: 50 })

    // Portrait 100x400 in a 200x200 view: height limits, so scale 0.5 and horizontal centering.
    expect(
      fitToView({ width: 100, height: 400 }, { width: 200, height: 200 }),
    ).toEqual({ scale: 0.5, offsetX: 75, offsetY: 0 })
  })

  it('clamps scale to the allowed range', () => {
    expect(clampScale(MIN_SCALE / 10)).toBe(MIN_SCALE)
    expect(clampScale(MAX_SCALE * 10)).toBe(MAX_SCALE)
    expect(clampScale(1)).toBe(1)
  })

  it('zooms around a point so that point stays under the same pixel', () => {
    const start = { scale: 1, offsetX: 0, offsetY: 0 }
    const point = { x: 100, y: 50 }

    const zoomed = zoomAt(start, 2, point)

    expect(zoomed.scale).toBe(2)
    // The image point that was at (100, 50) is still at (100, 50) after zooming.
    const worldX = (point.x - start.offsetX) / start.scale
    const worldY = (point.y - start.offsetY) / start.scale
    expect(worldX * zoomed.scale + zoomed.offsetX).toBeCloseTo(point.x)
    expect(worldY * zoomed.scale + zoomed.offsetY).toBeCloseTo(point.y)
  })

  it('never zooms beyond the clamped scale range', () => {
    const atMax = { scale: MAX_SCALE, offsetX: 0, offsetY: 0 }
    expect(zoomAt(atMax, 2, { x: 0, y: 0 }).scale).toBe(MAX_SCALE)

    const atMin = { scale: MIN_SCALE, offsetX: 0, offsetY: 0 }
    expect(zoomAt(atMin, 0.5, { x: 0, y: 0 }).scale).toBe(MIN_SCALE)
  })

  it('pans by the given offsets without changing scale', () => {
    expect(panBy({ scale: 2, offsetX: 10, offsetY: -5 }, 40, -15)).toEqual({
      scale: 2,
      offsetX: 50,
      offsetY: -20,
    })
  })
})
