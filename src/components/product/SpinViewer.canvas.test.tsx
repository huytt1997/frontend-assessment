import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ProductFrame } from '@/types/product'
import { SpinViewer } from './SpinViewer'

const FRAME_COUNT = 36
const frameUrl = (index: number) =>
  `http://localhost:8000/img/frames/ast_00007/${index}.png`

function setSlider(value: number) {
  fireEvent.change(screen.getByRole('slider', { name: 'Rotation angle' }), {
    target: { value: String(value) },
  })
}

function frameFixtures(): ProductFrame[] {
  return Array.from({ length: FRAME_COUNT }, (_, index) => ({
    index,
    angle: index * 10,
    url: frameUrl(index),
  }))
}

// jsdom never loads images. This stand-in reports every load as successful on the next
// microtask, so the default preloader and the canvas draw path run as they do in a browser.
class AutoLoadImage {
  static instances: AutoLoadImage[] = []
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  private source = ''

  constructor() {
    AutoLoadImage.instances.push(this)
  }

  get src() {
    return this.source
  }

  set src(value: string) {
    this.source = value
    queueMicrotask(() => {
      this.onload?.()
    })
  }
}

// Like a browser, this stand-in is incomplete until its load finishes, one microtask after src is
// set. Frames decoded again on demand therefore arrive later than the draw that requested them.
class DecodingImage {
  static instances: DecodingImage[] = []
  complete = false
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  private source = ''

  constructor() {
    DecodingImage.instances.push(this)
  }

  get src() {
    return this.source
  }

  set src(value: string) {
    this.source = value
    queueMicrotask(() => {
      this.complete = true
      this.onload?.()
    })
  }
}

describe('SpinViewer canvas drawing', () => {
  afterEach(() => {
    AutoLoadImage.instances = []
    DecodingImage.instances = []
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('draws the loaded image of the new frame when the frame changes', async () => {
    vi.stubGlobal('Image', AutoLoadImage)
    const drawImage = vi.fn()
    const context: Pick<CanvasRenderingContext2D, 'drawImage' | 'clearRect'> = {
      drawImage,
      clearRect: vi.fn(),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => context as CanvasRenderingContext2D,
    )
    render(<SpinViewer frames={frameFixtures()} productName="Oak bench" />)
    await waitFor(() => {
      expect(screen.queryByText(/^Loading views/)).not.toBeInTheDocument()
    })
    const drawsBeforeChange = drawImage.mock.calls.length

    fireEvent.change(screen.getByRole('slider', { name: 'Rotation angle' }), {
      target: { value: '5' },
    })

    expect(drawImage.mock.calls.length).toBeGreaterThan(drawsBeforeChange)
    const frameFive = AutoLoadImage.instances.find(
      (image) => image.src === frameUrl(5),
    )
    expect(frameFive).toBeDefined()
    const lastDrawn: unknown = drawImage.mock.calls.at(-1)?.[0]
    expect(lastDrawn).toBe(frameFive)
  })

  it('decodes a released frame again and draws it once it has loaded', async () => {
    vi.stubGlobal('Image', DecodingImage)
    const drawImage = vi.fn()
    const context: Pick<CanvasRenderingContext2D, 'drawImage' | 'clearRect'> = {
      drawImage,
      clearRect: vi.fn(),
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => context as CanvasRenderingContext2D,
    )
    const lastDrawn = (): unknown => drawImage.mock.calls.at(-1)?.[0]
    const elementsFor = (index: number) =>
      DecodingImage.instances.filter((image) => image.src === frameUrl(index))
    render(<SpinViewer frames={frameFixtures()} productName="Oak bench" />)
    await waitFor(() => {
      expect(screen.queryByText(/^Loading views/)).not.toBeInTheDocument()
    })
    const decodedAtStart = elementsFor(0)[0]
    expect(decodedAtStart).toBeDefined()

    // Rotating to frame 20 moves the window to frames 14 to 25, which releases frame 0.
    setSlider(20)
    await waitFor(() => {
      expect(lastDrawn()).toBe(elementsFor(20).at(-1))
    })
    const shownBeforeReturn = lastDrawn()

    // Frame 0 is no longer retained, so it is decoded again. Until that finishes, the stage keeps
    // the frame it already shows instead of going blank.
    setSlider(0)
    expect(lastDrawn()).toBe(shownBeforeReturn)
    await waitFor(() => {
      expect(lastDrawn()).not.toBe(shownBeforeReturn)
    })
    const decodedAgain = elementsFor(0).at(-1)
    expect(decodedAgain).not.toBe(decodedAtStart)
    expect(lastDrawn()).toBe(decodedAgain)
  })
})
