import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ProductFrame } from '@/types/product'
import { SpinViewer } from './SpinViewer'

const FRAME_COUNT = 36
const frameUrl = (index: number) =>
  `http://localhost:8000/img/frames/ast_00007/${index}.png`

function frameFixtures(): ProductFrame[] {
  return Array.from({ length: FRAME_COUNT }, (_, index) => ({
    index,
    angle: index * 10,
    url: frameUrl(index),
  }))
}

describe('SpinViewer load progress and failures', () => {
  it('reports the frames that could not be loaded and retries only those', async () => {
    const failing = new Set([frameUrl(2), frameUrl(7)])
    const loadFrame = vi.fn(async (url: string) => {
      if (failing.has(url)) throw new Error('network')
    })
    render(
      <SpinViewer
        frames={frameFixtures()}
        productName="Oak bench"
        loadFrame={loadFrame}
      />,
    )
    await waitFor(() => {
      expect(
        screen.getByText('2 of 36 views could not be loaded'),
      ).toBeInTheDocument()
    })
    failing.clear()
    const callsBeforeRetry = loadFrame.mock.calls.length

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    await waitFor(() => {
      expect(
        screen.queryByText('2 of 36 views could not be loaded'),
      ).not.toBeInTheDocument()
    })
    expect(
      loadFrame.mock.calls.slice(callsBeforeRetry).map(([url]) => url),
    ).toEqual([frameUrl(2), frameUrl(7)])
  })
})
