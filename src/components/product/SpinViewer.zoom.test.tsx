import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ProductFrame } from '@/types/product'
import { SpinViewer } from './SpinViewer'

const PRODUCT_NAME = 'Oak bench'

function frameFixtures(): ProductFrame[] {
  return Array.from({ length: 36 }, (_, index) => ({
    index,
    angle: index * 10,
    url: `http://localhost:8000/img/frames/ast_00007/${index}.png`,
  }))
}

function renderViewer() {
  render(
    <SpinViewer
      frames={frameFixtures()}
      productName={PRODUCT_NAME}
      loadFrame={async () => undefined}
    />,
  )
}

const zoomIn = () => screen.getByRole('button', { name: 'Zoom in' })
const zoomOut = () => screen.getByRole('button', { name: 'Zoom out' })
const reset = () => screen.getByRole('button', { name: 'Reset zoom' })
const stage = () =>
  screen.getByRole('img', { name: `${PRODUCT_NAME}, viewed at 0°` })

describe('SpinViewer zoom controls', () => {
  it('zoom buttons step and clamp', () => {
    renderViewer()
    expect(screen.getByText('Zoom 100%')).toHaveAttribute('aria-live', 'polite')
    expect(zoomOut()).toBeDisabled()

    const steps = ['Zoom 150%', 'Zoom 225%', 'Zoom 338%', 'Zoom 400%']
    for (const label of steps) {
      fireEvent.click(zoomIn())
      expect(screen.getByText(label)).toBeInTheDocument()
    }

    expect(zoomIn()).toBeDisabled()
    expect(zoomOut()).toBeEnabled()
  })

  it('reset returns to 100%', () => {
    renderViewer()
    fireEvent.click(zoomIn())
    fireEvent.click(zoomIn())
    expect(reset()).toBeEnabled()

    fireEvent.click(reset())

    expect(screen.getByText('Zoom 100%')).toBeInTheDocument()
    // jsdom may drop the zero y component when it serializes the transform.
    expect(stage().style.transform).toMatch(
      /^translate\(0px(, 0px)?\) scale\(1\)$/,
    )
    expect(reset()).toBeDisabled()
  })

  it('stage touch-action follows zoom', () => {
    renderViewer()
    expect(stage()).toHaveClass('touch-pan-y')
    expect(stage()).not.toHaveClass('touch-none')

    fireEvent.click(zoomIn())

    expect(stage()).toHaveClass('touch-none')
    expect(stage()).not.toHaveClass('touch-pan-y')
  })

  it('stage is keyboard-focusable and describes its keys', () => {
    renderViewer()
    const describedBy = stage().getAttribute('aria-describedby')

    expect(stage()).toHaveAttribute('tabindex', '0')
    expect(describedBy).not.toBeNull()
    expect(document.getElementById(describedBy ?? '')).toHaveTextContent(
      /zoom/i,
    )
  })

  it('rotation keeps zoom', () => {
    renderViewer()
    fireEvent.click(zoomIn())

    fireEvent.change(screen.getByRole('slider', { name: 'Rotation angle' }), {
      target: { value: '5' },
    })

    expect(screen.getByText('50°')).toBeInTheDocument()
    expect(screen.getByText('Zoom 150%')).toBeInTheDocument()
  })
})
