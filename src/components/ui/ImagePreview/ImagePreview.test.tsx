import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ImagePreview } from './ImagePreview'
import type { PreviewImage } from './types'

const IMAGES: readonly PreviewImage[] = Array.from({ length: 10 }, (_, i) => ({
  src: `/img/${i + 1}.svg`,
  alt: `Photo ${i + 1}`,
  caption: `Caption ${i + 1}`,
}))

function renderPreview(index: number | null) {
  const onIndexChange = vi.fn()
  const onClose = vi.fn()
  render(
    <ImagePreview
      images={IMAGES}
      index={index}
      onIndexChange={onIndexChange}
      onClose={onClose}
    />,
  )
  return { onIndexChange, onClose, user: userEvent.setup() }
}

describe('ImagePreview', () => {
  it('shows current image, its alt as dialog title and the counter', () => {
    renderPreview(2)

    expect(screen.getByRole('dialog', { name: 'Photo 3' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Photo 3' })).toBeInTheDocument()
    expect(screen.getByText('Caption 3')).toBeInTheDocument()
    expect(screen.getByText('3 of 10')).toHaveAttribute('aria-live', 'polite')
  })

  it('navigates with buttons and arrow keys', async () => {
    const { onIndexChange, user } = renderPreview(2)

    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(onIndexChange).toHaveBeenLastCalledWith(3)

    await user.click(screen.getByRole('button', { name: 'Previous' }))
    expect(onIndexChange).toHaveBeenLastCalledWith(1)

    await user.keyboard('{ArrowRight}')
    expect(onIndexChange).toHaveBeenLastCalledWith(3)

    await user.keyboard('{ArrowLeft}')
    expect(onIndexChange).toHaveBeenLastCalledWith(1)
  })

  it('disables Previous on the first image and ignores ArrowLeft', async () => {
    const { onIndexChange, user } = renderPreview(0)

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
    await user.keyboard('{ArrowLeft}')
    expect(onIndexChange).not.toHaveBeenCalled()
  })

  it('disables Next on the last image and ignores ArrowRight', async () => {
    const { onIndexChange, user } = renderPreview(9)

    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled()
    await user.keyboard('{ArrowRight}')
    expect(onIndexChange).not.toHaveBeenCalled()
  })

  it('renders nothing when index is null', () => {
    renderPreview(null)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes on Escape', async () => {
    const { onClose, user } = renderPreview(0)

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('toggles zoom with a pressed state', async () => {
    const { user } = renderPreview(0)
    const zoom = screen.getByRole('button', { name: 'Zoom 2×' })
    expect(zoom).toHaveAttribute('aria-pressed', 'false')

    await user.click(zoom)
    expect(zoom).toHaveAttribute('aria-pressed', 'true')
  })
})
