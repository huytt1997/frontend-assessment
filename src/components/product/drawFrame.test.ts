import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearFrame, drawFrame } from './drawFrame'

// jsdom has no layout, so the CSS box is stubbed. The canvas context is a recording fake.
function canvasWithBox(width: number, height: number) {
  const canvas = document.createElement('canvas')
  vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
    width,
    height,
  } as DOMRect)
  return canvas
}

function recordingContext() {
  const drawImage = vi.fn()
  const clearRect = vi.fn()
  const context: Pick<CanvasRenderingContext2D, 'drawImage' | 'clearRect'> = {
    drawImage,
    clearRect,
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => context as CanvasRenderingContext2D,
  )
  return { drawImage, clearRect }
}

describe('drawFrame', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('sizes the bitmap to the CSS box times the device pixel ratio and draws the whole frame', () => {
    vi.stubGlobal('devicePixelRatio', 2)
    const { drawImage } = recordingContext()
    const canvas = canvasWithBox(300, 280)
    const image = document.createElement('img')

    drawFrame(canvas, image)

    expect(canvas.width).toBe(600)
    expect(canvas.height).toBe(560)
    expect(drawImage).toHaveBeenCalledWith(image, 0, 0, 600, 560)
  })

  it('does nothing when the canvas has no 2d context', () => {
    const canvas = canvasWithBox(300, 300)

    expect(() => {
      drawFrame(canvas, document.createElement('img'))
    }).not.toThrow()
  })

  it('clears the bitmap', () => {
    const { clearRect } = recordingContext()
    const canvas = canvasWithBox(300, 300)
    canvas.width = 300
    canvas.height = 300

    clearFrame(canvas)

    expect(clearRect).toHaveBeenCalledWith(0, 0, 300, 300)
  })
})
