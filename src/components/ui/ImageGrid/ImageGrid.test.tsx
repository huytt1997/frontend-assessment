import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ImageGrid } from './ImageGrid'

const items = [
  { id: 'a', src: '/demo-images/sunset.svg', alt: 'Sunset' },
  {
    id: 'b',
    src: '/demo-images/hills.svg',
    alt: 'Hills',
    caption: 'Green hills',
  },
]

describe('ImageGrid', () => {
  it('renders items', () => {
    render(<ImageGrid items={items} />)

    const list = screen.getByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(items.length)
    expect(screen.getByRole('img', { name: 'Sunset' })).toBeInTheDocument()
    expect(screen.getByText('Green hills')).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('loading and empty states', () => {
    const { rerender } = render(<ImageGrid items={[]} loading />)

    expect(screen.getAllByTestId('image-grid-skeleton').length).toBeGreaterThan(
      0,
    )
    expect(screen.queryByRole('heading')).toBeNull()

    rerender(<ImageGrid items={[]} />)

    expect(
      screen.getByRole('heading', { name: 'No images' }),
    ).toBeInTheDocument()
  })

  it('clickable tiles report index', async () => {
    const user = userEvent.setup()
    const onItemClick = vi.fn()
    render(<ImageGrid items={items} onItemClick={onItemClick} />)

    await user.click(screen.getByRole('button', { name: 'Hills' }))

    expect(onItemClick).toHaveBeenCalledWith(1)
    expect(onItemClick).toHaveBeenCalledTimes(1)
  })
})
