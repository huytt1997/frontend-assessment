import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it('renders image', () => {
    render(<Avatar name="Ada Lovelace" src="/ada.png" />)

    const image = screen.getByRole('img', { name: 'Ada Lovelace' })
    expect(image.tagName).toBe('IMG')
    expect(image).toHaveAttribute('src', '/ada.png')
  })

  it('falls back to initials on error', () => {
    render(<Avatar name="Ada Lovelace" src="/broken.png" />)

    fireEvent.error(screen.getByRole('img', { name: 'Ada Lovelace' }))

    const fallback = screen.getByRole('img', { name: 'Ada Lovelace' })
    expect(fallback.tagName).not.toBe('IMG')
    expect(fallback).toHaveTextContent('AL')
  })

  it('falls back to icon without name', () => {
    const { container, rerender } = render(<Avatar />)

    const fallback = screen.getByRole('img', { name: 'User' })
    expect(fallback.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')

    rerender(<Avatar name="   " />)
    expect(screen.getByRole('img', { name: 'User' })).toBeInTheDocument()
    expect(container.querySelector('img')).toBeNull()
  })

  it('retries a new src after an earlier error', () => {
    const { rerender } = render(
      <Avatar name="Ada Lovelace" src="/broken.png" />,
    )
    fireEvent.error(screen.getByRole('img', { name: 'Ada Lovelace' }))
    expect(screen.getByRole('img', { name: 'Ada Lovelace' }).tagName).not.toBe(
      'IMG',
    )

    rerender(<Avatar name="Ada Lovelace" src="/fixed.png" />)
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toHaveAttribute(
      'src',
      '/fixed.png',
    )
  })
})
