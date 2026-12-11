import { describe, expect, it } from 'vitest'
import { getVirtualRange } from './getVirtualRange'

const ITEM_HEIGHT = 20
const VIEWPORT_HEIGHT = 100
const OVERSCAN = 2
const ITEM_COUNT = 1000

describe('getVirtualRange', () => {
  it('mounts the first window at the top, plus overscan', () => {
    expect(
      getVirtualRange({
        scrollTop: 0,
        viewportHeight: VIEWPORT_HEIGHT,
        itemHeight: ITEM_HEIGHT,
        itemCount: ITEM_COUNT,
        overscan: OVERSCAN,
      }),
    ).toEqual({ start: 0, end: 7, offsetTop: 0, totalHeight: 20000 })
  })

  it('computes the window and offset in the middle of the list', () => {
    expect(
      getVirtualRange({
        scrollTop: 400,
        viewportHeight: VIEWPORT_HEIGHT,
        itemHeight: ITEM_HEIGHT,
        itemCount: ITEM_COUNT,
        overscan: OVERSCAN,
      }),
    ).toEqual({ start: 18, end: 27, offsetTop: 360, totalHeight: 20000 })
  })

  it('clamps the end to itemCount at the bottom', () => {
    const range = getVirtualRange({
      scrollTop: 19900,
      viewportHeight: VIEWPORT_HEIGHT,
      itemHeight: ITEM_HEIGHT,
      itemCount: ITEM_COUNT,
      overscan: OVERSCAN,
    })
    expect(range.end).toBe(ITEM_COUNT)
    expect(range.start).toBe(993)
  })

  it('returns an empty range for an empty list', () => {
    expect(
      getVirtualRange({
        scrollTop: 0,
        viewportHeight: VIEWPORT_HEIGHT,
        itemHeight: ITEM_HEIGHT,
        itemCount: 0,
        overscan: OVERSCAN,
      }),
    ).toEqual({ start: 0, end: 0, offsetTop: 0, totalHeight: 0 })
  })

  it('treats a negative scrollTop as 0', () => {
    expect(
      getVirtualRange({
        scrollTop: -50,
        viewportHeight: VIEWPORT_HEIGHT,
        itemHeight: ITEM_HEIGHT,
        itemCount: ITEM_COUNT,
        overscan: OVERSCAN,
      }),
    ).toEqual({ start: 0, end: 7, offsetTop: 0, totalHeight: 20000 })
  })

  it('keeps start within bounds when itemCount shrinks past the scroll position', () => {
    const range = getVirtualRange({
      scrollTop: 400,
      viewportHeight: VIEWPORT_HEIGHT,
      itemHeight: ITEM_HEIGHT,
      itemCount: 10,
      overscan: OVERSCAN,
    })
    expect(range.start).toBeLessThanOrEqual(10)
    expect(range.end).toBe(10)
    expect(range.start).toBeLessThanOrEqual(range.end)
    expect(range.totalHeight).toBe(200)
  })
})
