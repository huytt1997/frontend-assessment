import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CanvasImageViewer } from './CanvasImageViewer'
import {
  FakeImage,
  installCanvasContext,
  installFakeImage,
  installLayout,
} from './canvasTestDoubles'

const SRC = '/img/ocean.svg'
const ALT = 'Ocean'

describe('CanvasImageViewer loading and drawing', () => {
  beforeEach(() => {
    installFakeImage()
    installLayout()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('shows a spinner until the image loads, then draws it at fit size', () => {
    const context = installCanvasContext()
    render(<CanvasImageViewer src={SRC} alt={ALT} />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    expect(context.drawImage).not.toHaveBeenCalled()

    FakeImage.latest().load()

    expect(context.drawImage).toHaveBeenCalled()
    // 800x600 image in a 400x300 view fits at 50%.
    expect(screen.getByText('Zoom 50%')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: ALT })).toBeInTheDocument()
  })

  it('shows an error state when the image fails to load', () => {
    installCanvasContext()
    render(<CanvasImageViewer src={SRC} alt={ALT} />)

    FakeImage.latest().fail()

    expect(
      screen.getByRole('heading', { name: 'Image could not be loaded' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: ALT })).not.toBeInTheDocument()
  })

  it('falls back to a plain image with the same alt without canvas support', () => {
    // Default setup stub: getContext returns null.
    render(<CanvasImageViewer src={SRC} alt={ALT} />)

    expect(screen.getByAltText(ALT)).toHaveAttribute('src', SRC)
    expect(
      screen.queryByRole('button', { name: 'Zoom in' }),
    ).not.toBeInTheDocument()
  })

  it('uses imageSize for fit and drawing when the browser reports a smaller size', () => {
    // An SVG without width/height reports 200x150. Declaring 400x300 fits it at 100% in a 400x300 view.
    const context = installCanvasContext()
    render(
      <CanvasImageViewer
        src={SRC}
        alt={ALT}
        imageSize={{ width: 400, height: 300 }}
      />,
    )
    FakeImage.latest().load()

    expect(screen.getByText('Zoom 100%')).toBeInTheDocument()
    expect(context.drawImage).toHaveBeenLastCalledWith(
      expect.anything(),
      0,
      0,
      400,
      300,
    )
  })

  it('ignores a load that finishes after the src changed', () => {
    const context = installCanvasContext()
    const { rerender } = render(<CanvasImageViewer src={SRC} alt={ALT} />)
    const stale = FakeImage.latest()

    rerender(<CanvasImageViewer src="/img/forest.svg" alt="Forest" />)
    stale.load()

    expect(context.drawImage).not.toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
  })
})
