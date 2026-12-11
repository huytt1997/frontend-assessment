import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Skeleton } from './Skeleton'

describe('Skeleton', () => {
  it('is hidden from assistive tech', () => {
    const { container } = render(<Skeleton />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('gives each shape a distinct class', () => {
    const shapes = ['rect', 'circle', 'text'] as const
    const shapeClasses = shapes.map((shape) => {
      const { container, unmount } = render(<Skeleton shape={shape} />)
      const className = container.firstElementChild?.getAttribute('class') ?? ''
      unmount()
      return className
    })

    expect(new Set(shapeClasses).size).toBe(shapes.length)
  })
})
