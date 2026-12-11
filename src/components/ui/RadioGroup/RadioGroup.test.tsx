import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { RadioGroup } from './RadioGroup'

const PLANS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'annual', label: 'Annual' },
  { value: 'lifetime', label: 'Lifetime', disabled: true },
]

function ControlledPlan({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState('monthly')
  return (
    <RadioGroup
      name="plan"
      legend="Billing plan"
      options={PLANS}
      value={value}
      onValueChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

describe('RadioGroup', () => {
  it('selects controlled and uncontrolled', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { unmount } = render(<ControlledPlan onChange={onChange} />)

    expect(screen.getByLabelText('Monthly')).toBeChecked()
    await user.click(screen.getByLabelText('Annual'))
    expect(onChange).toHaveBeenCalledWith('annual')
    expect(screen.getByLabelText('Annual')).toBeChecked()
    unmount()

    render(
      <RadioGroup
        name="plan-u"
        legend="Plan"
        options={PLANS}
        defaultValue="annual"
      />,
    )
    expect(screen.getByLabelText('Annual')).toBeChecked()
    await user.click(screen.getByLabelText('Monthly'))
    expect(screen.getByLabelText('Monthly')).toBeChecked()
    expect(screen.getByLabelText('Annual')).not.toBeChecked()
  })

  it('moves selection with arrow keys', async () => {
    const user = userEvent.setup()
    render(
      <RadioGroup
        name="plan-keys"
        legend="Plan"
        options={PLANS}
        defaultValue="monthly"
      />,
    )

    screen.getByLabelText('Monthly').focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByLabelText('Annual')).toBeChecked()
    expect(screen.getByLabelText('Annual')).toHaveFocus()
  })

  it('is a labelled group', () => {
    render(<RadioGroup name="plan-g" legend="Billing plan" options={PLANS} />)
    expect(
      screen.getByRole('group', { name: 'Billing plan' }),
    ).toBeInTheDocument()
  })

  it('shows group error', () => {
    render(
      <RadioGroup
        name="plan-e"
        legend="Billing plan"
        options={PLANS}
        error="Choose a billing plan"
      />,
    )

    const group = screen.getByRole('group', { name: 'Billing plan' })
    expect(group).toHaveAccessibleDescription('Choose a billing plan')
    expect(screen.getByText('Choose a billing plan')).toBeInTheDocument()
  })
})
