import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('navigates pages', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={1} pageCount={5} onPageChange={onPageChange} />)

    const nav = screen.getByRole('navigation', { name: 'Pagination' })
    expect(within(nav).getByRole('button', { name: 'Page 1' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(
      within(nav).getByRole('button', { name: 'Page 2' }),
    ).not.toHaveAttribute('aria-current')

    await user.click(within(nav).getByRole('button', { name: 'Page 3' }))
    expect(onPageChange).toHaveBeenLastCalledWith(3)

    await user.click(within(nav).getByRole('button', { name: 'Next' }))
    expect(onPageChange).toHaveBeenLastCalledWith(2)
  })

  it('disables prev and next at bounds', () => {
    const onPageChange = vi.fn()
    const { rerender } = render(
      <Pagination page={1} pageCount={5} onPageChange={onPageChange} />,
    )
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()

    rerender(<Pagination page={5} pageCount={5} onPageChange={onPageChange} />)
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('renders nothing for single page', () => {
    const { container } = render(
      <Pagination page={1} pageCount={1} onPageChange={vi.fn()} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('renders the ellipsis as text, not as a control', () => {
    render(<Pagination page={1} pageCount={10} onPageChange={vi.fn()} />)
    const nav = screen.getByRole('navigation', { name: 'Pagination' })

    expect(screen.getByText('More pages')).toBeInTheDocument()
    // Previous, pages 1 to 5, page 10 and Next. The ellipsis is not a button.
    expect(within(nav).getAllByRole('button')).toHaveLength(8)
  })

  it('shows the last page as current when page is past the end', () => {
    render(<Pagination page={42} pageCount={5} onPageChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Page 5' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })
})
