import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('toggles via label and keyboard', async () => {
    const user = userEvent.setup()
    render(<Checkbox label="Accept terms" />)

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' })
    expect(checkbox).not.toBeChecked()

    await user.tab()
    expect(checkbox).toHaveFocus()
    await user.keyboard(' ')
    expect(checkbox).toBeChecked()

    await user.click(screen.getByText('Accept terms'))
    expect(checkbox).not.toBeChecked()
  })

  it('shows error', () => {
    render(
      <Checkbox
        label="Accept terms"
        description="Required to continue"
        error="You must accept the terms"
      />,
    )

    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' })
    expect(checkbox).toHaveAttribute('aria-invalid', 'true')
    expect(checkbox).toHaveAccessibleDescription(
      'Required to continue You must accept the terms',
    )
    expect(screen.getByText('You must accept the terms')).toBeInTheDocument()
  })
})
