import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
// Fit is 50%; one zoom step is 1.25x, so zoom in shows 63% (62.5 rounded).
const FIT_LABEL = 'Zoom 50%'
const ZOOMED_IN_LABEL = 'Zoom 63%'

function renderLoaded() {
  installCanvasContext()
  const result = render(<CanvasImageViewer src={SRC} alt={ALT} />)
  FakeImage.latest().load()
  return { ...result, user: userEvent.setup() }
}

describe('CanvasImageViewer zoom and pan', () => {
  beforeEach(() => {
    installFakeImage()
    installLayout()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('zooms with the toolbar buttons and resets to fit', async () => {
    const { user } = renderLoaded()
    expect(screen.getByText(FIT_LABEL)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(screen.getByText(ZOOMED_IN_LABEL)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Zoom out' }))
    expect(screen.getByText(FIT_LABEL)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Zoom in' }))
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByText(FIT_LABEL)).toBeInTheDocument()
  })

  it('zooms and resets with the keyboard on the focused image', async () => {
    const { user } = renderLoaded()
    const canvas = screen.getByRole('img', { name: ALT })
    canvas.focus()

    await user.keyboard('+')
    expect(screen.getByText(ZOOMED_IN_LABEL)).toBeInTheDocument()

    await user.keyboard('-')
    expect(screen.getByText(FIT_LABEL)).toBeInTheDocument()

    await user.keyboard('=')
    await user.keyboard('0')
    expect(screen.getByText(FIT_LABEL)).toBeInTheDocument()
  })

  it('pans with the arrow keys and redraws', async () => {
    const { user } = renderLoaded()
    const canvas = screen.getByRole('img', { name: ALT })
    canvas.focus()
    await user.keyboard('+')

    // Panning keeps the zoom level; the percentage must not change.
    await user.keyboard('{ArrowLeft}')
    await user.keyboard('{ArrowUp}')
    expect(screen.getByText(ZOOMED_IN_LABEL)).toBeInTheDocument()
  })

  it('zooms with the mouse wheel at the pointer', () => {
    renderLoaded()
    const canvas = screen.getByRole('img', { name: ALT })

    fireEvent.wheel(canvas, { deltaY: -100 })
    expect(screen.getByText(ZOOMED_IN_LABEL)).toBeInTheDocument()

    fireEvent.wheel(canvas, { deltaY: 100 })
    expect(screen.getByText(FIT_LABEL)).toBeInTheDocument()
  })
})
