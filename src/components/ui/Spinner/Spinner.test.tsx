import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Spinner } from './Spinner'

describe('Spinner', () => {
  it('announces loading with custom label', () => {
    const { rerender } = render(<Spinner />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')

    rerender(<Spinner label="Saving changes" />)
    expect(screen.getByRole('status')).toHaveTextContent('Saving changes')
    expect(screen.queryByText('Loading')).not.toBeInTheDocument()
  })

  it('hides the animated glyph from assistive tech', () => {
    const { container } = render(<Spinner />)
    expect(container.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    )
  })

  it('gives each size a distinct glyph class', () => {
    const classes = (['sm', 'md', 'lg'] as const).map((size) => {
      const { container, unmount } = render(<Spinner size={size} />)
      const className =
        container.querySelector('svg')?.getAttribute('class') ?? ''
      unmount()
      return className
    })

    expect(new Set(classes).size).toBe(3)
  })
})
