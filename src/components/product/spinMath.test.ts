import { describe, expect, it } from 'vitest'
import {
  DRAG_PX_PER_FRAME,
  frameAfterDrag,
  frameWindow,
  nearestLoadedFrame,
  wrapFrameIndex,
  type FrameLoadState,
} from './spinMath'

const FRAME_COUNT = 36
const WINDOW_SIZE = 12

describe('frameWindow', () => {
  it('centers the window on the current frame', () => {
    expect(frameWindow(20, FRAME_COUNT, WINDOW_SIZE)).toEqual([
      14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25,
    ])
  })

  it('wraps past frame 0 when the window starts before the first frame', () => {
    expect(frameWindow(0, FRAME_COUNT, WINDOW_SIZE)).toEqual([
      30, 31, 32, 33, 34, 35, 0, 1, 2, 3, 4, 5,
    ])
  })

  it('wraps past the last frame when the window ends after it', () => {
    expect(frameWindow(35, FRAME_COUNT, WINDOW_SIZE)).toEqual([
      29, 30, 31, 32, 33, 34, 35, 0, 1, 2, 3, 4,
    ])
  })

  it('keeps every frame of a turn shorter than the window', () => {
    expect(frameWindow(3, 5, WINDOW_SIZE)).toEqual([0, 1, 2, 3, 4])
  })

  it('always includes the current frame', () => {
    for (let index = 0; index < FRAME_COUNT; index += 1) {
      expect(frameWindow(index, FRAME_COUNT, WINDOW_SIZE)).toContain(index)
    }
  })
})

describe('wrapFrameIndex', () => {
  it('wraps at both ends', () => {
    expect(wrapFrameIndex(-1, FRAME_COUNT)).toBe(35)
    expect(wrapFrameIndex(FRAME_COUNT, FRAME_COUNT)).toBe(0)
  })

  it('keeps in-range indexes unchanged', () => {
    expect(wrapFrameIndex(0, FRAME_COUNT)).toBe(0)
    expect(wrapFrameIndex(35, FRAME_COUNT)).toBe(35)
  })

  it('wraps several turns in either direction', () => {
    expect(wrapFrameIndex(37, FRAME_COUNT)).toBe(1)
    expect(wrapFrameIndex(-37, FRAME_COUNT)).toBe(35)
  })

  it('always returns 0 for a single frame', () => {
    expect(wrapFrameIndex(5, 1)).toBe(0)
    expect(wrapFrameIndex(-5, 1)).toBe(0)
  })
})

describe('frameAfterDrag', () => {
  it('advances the frame when dragging left', () => {
    expect(DRAG_PX_PER_FRAME).toBe(8)
    expect(frameAfterDrag(0, -80, FRAME_COUNT)).toBe(10)
  })

  it('steps back when dragging right and wraps past frame 0', () => {
    expect(frameAfterDrag(0, 8, FRAME_COUNT)).toBe(35)
  })

  it('ignores movement smaller than one frame step', () => {
    expect(frameAfterDrag(5, 3, FRAME_COUNT)).toBe(5)
    expect(frameAfterDrag(5, -7, FRAME_COUNT)).toBe(5)
  })

  it('counts whole steps only, truncating toward zero', () => {
    expect(frameAfterDrag(0, -15, FRAME_COUNT)).toBe(1)
    expect(frameAfterDrag(0, -16, FRAME_COUNT)).toBe(2)
  })
})

describe('nearestLoadedFrame', () => {
  const loaded = (...indexes: number[]): FrameLoadState[] =>
    Array.from({ length: FRAME_COUNT }, (_, index) =>
      indexes.includes(index) ? 'loaded' : 'pending',
    )

  it('returns null when no frame is loaded', () => {
    expect(nearestLoadedFrame(0, loaded())).toBeNull()
  })

  it('returns null for an empty frame list', () => {
    expect(nearestLoadedFrame(0, [])).toBeNull()
  })

  it('returns the requested frame when it is loaded', () => {
    expect(nearestLoadedFrame(7, loaded(3, 7))).toBe(7)
  })

  it('returns the closest loaded frame', () => {
    expect(nearestLoadedFrame(3, loaded(0, 4))).toBe(4)
    expect(nearestLoadedFrame(2, loaded(0, 4))).toBe(0)
  })

  it('prefers the lower index when two loaded frames are equally close', () => {
    expect(nearestLoadedFrame(1, loaded(0, 2))).toBe(0)
  })

  it('finds a loaded frame across the 359 to 0 wrap', () => {
    expect(nearestLoadedFrame(35, loaded(0))).toBe(0)
  })

  it('skips frames that failed to load', () => {
    const states: FrameLoadState[] = ['failed', 'loaded']

    expect(nearestLoadedFrame(0, states)).toBe(1)
  })
})
