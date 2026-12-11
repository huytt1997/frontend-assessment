import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('renders content and action', () => {
    render(
      <EmptyState
        title="No projects yet"
        description="Create one to get started."
        icon={<span data-testid="empty-icon">icon</span>}
        action={<button type="button">Create project</button>}
      />,
    )

    expect(
      screen.getByRole('heading', { level: 2, name: 'No projects yet' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Create one to get started.')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Create project' }),
    ).toBeInTheDocument()
    expect(
      screen.getByTestId('empty-icon').closest('[aria-hidden="true"]'),
    ).not.toBeNull()
  })

  it('omits description, icon and action when absent', () => {
    render(<EmptyState title="Nothing here" />)

    expect(
      screen.getByRole('heading', { name: 'Nothing here' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByTestId('empty-icon')).not.toBeInTheDocument()
  })
})
