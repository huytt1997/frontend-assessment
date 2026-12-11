import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageLayout } from './PageLayout'

describe('PageLayout', () => {
  it('renders header, sidebar and content', () => {
    render(
      <PageLayout
        header={<h1>Dashboard</h1>}
        sidebar={<a href="/reports">Reports</a>}
        sidebarLabel="Section navigation"
      >
        Main body
      </PageLayout>,
    )

    expect(
      screen.getByRole('heading', { name: 'Dashboard' }),
    ).toBeInTheDocument()
    const aside = screen.getByRole('complementary', {
      name: 'Section navigation',
    })
    expect(aside).toContainElement(
      screen.getByRole('link', { name: 'Reports' }),
    )
    expect(screen.getByText('Main body')).toBeInTheDocument()
    expect(aside.parentElement).toHaveClass('lg:grid-cols-4')
  })

  it('omits aside without sidebar', () => {
    render(<PageLayout>Only content</PageLayout>)

    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(screen.getByText('Only content')).toBeInTheDocument()
  })

  it('never renders a second main landmark', () => {
    render(
      <PageLayout header={<h1>Page</h1>} sidebar={<span>Nav</span>}>
        Body
      </PageLayout>,
    )

    expect(screen.queryByRole('main')).not.toBeInTheDocument()
  })
})
