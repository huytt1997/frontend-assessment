import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Select } from './Select'

const COUNTRIES = [
  { value: 'fr', label: 'France' },
  { value: 'de', label: 'Germany', disabled: true },
  { value: 'jp', label: 'Japan' },
]

describe('Select', () => {
  it('renders options and placeholder', () => {
    render(
      <Select
        label="Country"
        options={COUNTRIES}
        placeholder="Choose a country"
      />,
    )

    const select = screen.getByRole('combobox', { name: 'Country' })
    const options = within(select).getAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'Choose a country',
      'France',
      'Germany',
      'Japan',
    ])
    expect(options[0]).toBeDisabled()
    expect(options[2]).toBeDisabled()
    expect(select).toHaveValue('')
  })

  it('selects an option', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Select
        label="Country"
        options={COUNTRIES}
        placeholder="Choose a country"
        onChange={onChange}
      />,
    )

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Country' }),
      'jp',
    )
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('combobox', { name: 'Country' })).toHaveValue('jp')
  })

  it('links description and error to the select', () => {
    render(
      <Select
        label="Country"
        options={COUNTRIES}
        description="Where you live"
        error="Pick a country"
      />,
    )

    const select = screen.getByRole('combobox', { name: 'Country' })
    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(select).toHaveAccessibleDescription('Where you live Pick a country')
  })
})
