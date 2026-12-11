import { act } from '@testing-library/react'
import { vi } from 'vitest'

// Test-only doubles. jsdom has no canvas, no image loading and no layout, so the viewer is
// exercised through these stand-ins at the boundary.

export const FAKE_NATURAL_WIDTH = 800
export const FAKE_NATURAL_HEIGHT = 600
export const FAKE_VIEW_WIDTH = 400
export const FAKE_VIEW_HEIGHT = 300

export type FakeContext = Pick<
  CanvasRenderingContext2D,
  'setTransform' | 'clearRect' | 'drawImage'
>

// Replaces global Image. Loads only happen when a test calls load() or fail().
export class FakeImage {
  static instances: FakeImage[] = []

  static latest(): FakeImage {
    const image = FakeImage.instances.at(-1)
    if (!image) throw new Error('No FakeImage was created')
    return image
  }

  naturalWidth = FAKE_NATURAL_WIDTH
  naturalHeight = FAKE_NATURAL_HEIGHT
  src = ''
  onload: (() => void) | null = null
  onerror: (() => void) | null = null

  constructor() {
    FakeImage.instances.push(this)
  }

  // Wrapped in act so the resulting state update is flushed before the test asserts.
  load() {
    act(() => {
      this.onload?.()
    })
  }

  fail() {
    act(() => {
      this.onerror?.()
    })
  }
}

// Makes getContext('2d') return a recording context. Returns the mocks for assertions.
export function installCanvasContext(): FakeContext {
  const context: FakeContext = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    context as CanvasRenderingContext2D,
  )
  return context
}

// Fixed layout size for every element, and a ResizeObserver that reports once on observe.
export function installLayout() {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(
    FAKE_VIEW_WIDTH,
  )
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(
    FAKE_VIEW_HEIGHT,
  )
  vi.stubGlobal(
    'ResizeObserver',
    class {
      private readonly callback: () => void
      constructor(callback: () => void) {
        this.callback = callback
      }
      observe() {
        this.callback()
      }
      unobserve() {}
      disconnect() {}
    },
  )
}

export function installFakeImage() {
  FakeImage.instances = []
  vi.stubGlobal('Image', FakeImage)
}
