import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('renders title, description, actions and breadcrumb', () => {
    render(
      <PageHeader
        title="Invoices"
        description="Recent billing activity"
        actions={<button type="button">New invoice</button>}
        breadcrumb={
          <nav aria-label="Breadcrumb">
            <a href="/">Home</a>
          </nav>
        }
      />,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'Invoices' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Recent billing activity')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'New invoice' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: 'Breadcrumb' }),
    ).toBeInTheDocument()
  })

  it('keeps exactly one h1 and omits optional slots when absent', () => {
    render(<PageHeader title="Settings" />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
