import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { Breadcrumb } from './Breadcrumb'
import type { BreadcrumbItem } from './types'

describe('Breadcrumb', () => {
  it('renders trail with current page', () => {
    // The last item has a target, but it is the current page, so it must not link to itself.
    const items: BreadcrumbItem[] = [
      { label: 'Home', to: '/' },
      { label: 'Projects', to: '/projects' },
      { label: 'Report', to: '/projects/report' },
    ]
    const { container } = renderWithProviders(<Breadcrumb items={items} />)

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    const list = within(nav).getByRole('list')
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '/',
    )
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'href',
      '/projects',
    )

    const current = screen.getByText('Report')
    expect(current).toHaveAttribute('aria-current', 'page')
    expect(
      screen.queryByRole('link', { name: 'Report' }),
    ).not.toBeInTheDocument()

    // One separator after each item except the last, all hidden from assistive tech.
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2)
  })

  it('renders nothing for empty items', () => {
    const { container } = renderWithProviders(<Breadcrumb items={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
