import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ImagePreview } from './ImagePreview'
import type { PreviewImage } from './types'

const IMAGES: readonly PreviewImage[] = Array.from({ length: 10 }, (_, i) => ({
  src: `/img/${i + 1}.svg`,
  alt: `Photo ${i + 1}`,
}))

// Owns the index state the way a page would, so navigation is observable end to end.
function Harness() {
  const [index, setIndex] = useState<number | null>(null)
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIndex(1)
        }}
      >
        Open preview
      </button>
      <ImagePreview
        images={IMAGES}
        index={index}
        onIndexChange={setIndex}
        onClose={() => {
          setIndex(null)
        }}
      />
    </>
  )
}

describe('ImagePreview focus and live state', () => {
  it('moves focus into the dialog and returns it to the opener on close', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Open preview' })

    await user.click(opener)
    expect(screen.getByRole('dialog', { name: 'Photo 2' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('keeps Tab focus inside the dialog', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open preview' }))
    const dialog = screen.getByRole('dialog')

    for (let press = 0; press < 12; press += 1) {
      await user.tab()
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    }
  })

  it('announces the new position after arrow navigation', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Open preview' }))
    expect(screen.getByText('2 of 10')).toBeInTheDocument()

    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('3 of 10')).toHaveAttribute('aria-live', 'polite')
    expect(screen.getByRole('dialog', { name: 'Photo 3' })).toBeInTheDocument()
  })
})
