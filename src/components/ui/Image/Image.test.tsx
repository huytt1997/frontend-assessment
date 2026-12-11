import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Image } from './Image'

describe('Image', () => {
  it('shows skeleton until loaded', () => {
    render(<Image src="/sunset.svg" alt="Sunset" />)
    const img = screen.getByRole('img', { name: 'Sunset' })

    expect(screen.getByTestId('image-skeleton')).toBeInTheDocument()
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')

    fireEvent.load(img)

    expect(screen.queryByTestId('image-skeleton')).not.toBeInTheDocument()
    expect(img).toHaveAttribute('src', '/sunset.svg')
  })

  it('shows fallback on error', () => {
    const { container } = render(<Image src="/missing.svg" alt="Sunset" />)

    fireEvent.error(screen.getByRole('img', { name: 'Sunset' }))

    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByRole('img', { name: 'Sunset' })).toHaveTextContent(
      'Image unavailable',
    )
    expect(screen.queryByTestId('image-skeleton')).not.toBeInTheDocument()
  })

  it('renders a custom fallback on error', () => {
    render(<Image src="/missing.svg" alt="" fallback={<p>No photo</p>} />)

    fireEvent.error(document.querySelector('img') as HTMLImageElement)

    expect(screen.getByText('No photo')).toBeInTheDocument()
  })

  it('hides the default fallback from assistive tech when decorative', () => {
    render(<Image src="/missing.svg" alt="" />)

    fireEvent.error(document.querySelector('img') as HTMLImageElement)

    expect(screen.queryByRole('img')).toBeNull()
    const label = screen.getByText('Image unavailable')
    expect(label.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('resets when src changes', () => {
    const { rerender } = render(<Image src="/a.svg" alt="Photo" />)
    fireEvent.error(screen.getByRole('img', { name: 'Photo' }))
    expect(screen.getByText('Image unavailable')).toBeInTheDocument()

    rerender(<Image src="/b.svg" alt="Photo" />)

    expect(screen.getByTestId('image-skeleton')).toBeInTheDocument()
    expect(screen.queryByText('Image unavailable')).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Photo' })).toHaveAttribute(
      'src',
      '/b.svg',
    )
  })

  it('requires alt at the type level', () => {
    // @ts-expect-error alt is required; decorative images pass alt=""
    const element = <Image src="/sunset.svg" />
    expect(element).toBeTruthy()
  })
})
