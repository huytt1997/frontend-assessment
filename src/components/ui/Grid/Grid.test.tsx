import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Grid } from './Grid'

describe('Grid', () => {
  it('maps number cols', () => {
    const { unmount } = render(<Grid cols={3}>Three</Grid>)
    expect(screen.getByText('Three')).toHaveClass(
      'grid',
      'grid-cols-3',
      'gap-4',
    )
    unmount()

    render(<Grid>Single</Grid>)
    expect(screen.getByText('Single')).toHaveClass('grid-cols-1')
  })

  it('maps responsive cols', () => {
    render(<Grid cols={{ base: 1, sm: 2, md: 3, lg: 4 }}>Responsive</Grid>)
    const grid = screen.getByText('Responsive')
    expect(grid).toHaveClass(
      'grid-cols-1',
      'sm:grid-cols-2',
      'md:grid-cols-3',
      'lg:grid-cols-4',
    )
  })

  it('defaults base to one column when responsive cols omit it', () => {
    render(<Grid cols={{ md: 2 }}>Partial</Grid>)
    const grid = screen.getByText('Partial')
    expect(grid).toHaveClass('grid-cols-1', 'md:grid-cols-2')
    expect(grid).not.toHaveClass('sm:grid-cols-1')
  })
})
