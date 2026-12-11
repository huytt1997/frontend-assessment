import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ProductFrame } from '@/types/product'
import { SpinViewer } from './SpinViewer'

const FRAME_COUNT = 36
const PRODUCT_NAME = 'Oak bench'

function frameFixtures(count = FRAME_COUNT): ProductFrame[] {
  return Array.from({ length: count }, (_, index) => ({
    index,
    angle: index * 10,
    url: `http://localhost:8000/img/frames/ast_00007/${index}.png`,
  }))
}

function slider() {
  return screen.getByRole('slider', { name: 'Rotation angle' })
}

function stage() {
  return screen.getByRole('img')
}

function setSlider(value: number) {
  fireEvent.change(slider(), { target: { value: String(value) } })
}

async function waitForPreloadToFinish() {
  await waitFor(() => {
    expect(screen.queryByText(/^Loading views/)).not.toBeInTheDocument()
  })
}

describe('SpinViewer rotation', () => {
  it('slider reaches all 36 frames', async () => {
    const loadFrame = vi.fn(async () => undefined)
    render(
      <SpinViewer
        frames={frameFixtures()}
        productName={PRODUCT_NAME}
        loadFrame={loadFrame}
      />,
    )
    await waitForPreloadToFinish()

    for (let index = 0; index < FRAME_COUNT; index += 1) {
      setSlider(index)

      expect(screen.getByText(`${index * 10}°`)).toBeInTheDocument()
      expect(stage()).toHaveAttribute(
        'data-frame-url',
        expect.stringMatching(new RegExp(`/${index}\\.png$`)),
      )
      expect(stage()).toHaveAttribute(
        'aria-label',
        `${PRODUCT_NAME}, viewed at ${index * 10}°`,
      )
    }
  })

  it('buttons wrap around', () => {
    render(
      <SpinViewer
        frames={frameFixtures()}
        productName={PRODUCT_NAME}
        loadFrame={async () => undefined}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Rotate left' }))
    expect(screen.getByText('350°')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Rotate right' }))
    expect(screen.getByText('0°')).toBeInTheDocument()
  })

  it('pointer drag rotates by horizontal movement only', () => {
    render(
      <SpinViewer
        frames={frameFixtures()}
        productName={PRODUCT_NAME}
        loadFrame={async () => undefined}
      />,
    )

    fireEvent.pointerDown(stage(), { clientX: 200, pointerId: 1 })
    fireEvent.pointerMove(stage(), { clientX: 120, pointerId: 1 })
    expect(screen.getByText('100°')).toBeInTheDocument()

    fireEvent.pointerMove(stage(), { clientX: 120, clientY: 600, pointerId: 1 })
    expect(screen.getByText('100°')).toBeInTheDocument()

    fireEvent.pointerUp(stage(), { clientX: 120, pointerId: 1 })
    fireEvent.pointerMove(stage(), { clientX: 0, pointerId: 1 })
    expect(screen.getByText('100°')).toBeInTheDocument()
  })

  it('shows the nearest loaded frame while others load', async () => {
    const loadFrame = (url: string) =>
      url.endsWith('/0.png')
        ? Promise.resolve()
        : new Promise<void>(() => undefined)
    render(
      <SpinViewer
        frames={frameFixtures()}
        productName={PRODUCT_NAME}
        loadFrame={loadFrame}
      />,
    )
    await waitFor(() => {
      expect(screen.getByText('Loading views 1 of 36')).toBeInTheDocument()
    })

    setSlider(5)

    expect(screen.getByText('50°')).toBeInTheDocument()
    expect(stage()).toHaveAttribute(
      'data-frame-url',
      expect.stringMatching(/\/0\.png$/),
    )
  })
})
