import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { Input } from './Input'

type FormValues = { name: string }

function RegisterHarness({
  onValid,
}: {
  onValid: (values: FormValues) => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { name: '' } })

  return (
    <form onSubmit={handleSubmit(onValid)}>
      <Input
        label="Name"
        error={errors.name?.message}
        {...register('name', {
          validate: (value) => value.trim() !== '' || 'Name is required',
        })}
      />
      <button type="submit">Save</button>
    </form>
  )
}

describe('Input', () => {
  it('labels and describes the input', () => {
    render(<Input label="Email" description="We never share it" />)

    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAccessibleDescription('We never share it')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('marks invalid with message', () => {
    render(<Input label="Email" error="Enter a valid email" />)

    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter a valid email')
    expect(screen.getByText('Enter a valid email')).toBeInTheDocument()
  })

  it('keeps the label accessible when hideLabel is set', () => {
    render(<Input label="Search terms" hideLabel />)
    expect(screen.getByLabelText('Search terms')).toBeInTheDocument()
  })

  it('forwards native attributes and shows a required marker', () => {
    const onChange = vi.fn()
    render(
      <Input
        label="Company"
        name="company"
        required
        disabled={false}
        onChange={onChange}
      />,
    )

    const input = screen.getByLabelText(/Company/)
    expect(input).toHaveAttribute('name', 'company')
    expect(input).toBeRequired()
    expect(screen.getByText('(required)')).toBeInTheDocument()
  })

  it('works with react-hook-form register', async () => {
    const user = userEvent.setup()
    const onValid = vi.fn()
    render(<RegisterHarness onValid={onValid} />)

    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(onValid).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText('Name'), 'Ada')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onValid).toHaveBeenCalledTimes(1)
    expect(onValid.mock.calls[0]?.[0]).toEqual({ name: 'Ada' })
  })
})
