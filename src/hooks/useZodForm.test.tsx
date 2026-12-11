import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { renderWithProviders, screen } from '@/test/render'
import { useZodForm } from './useZodForm'

const NAME_TOO_SHORT = 'Name is too short'

const schema = z.object({
  name: z.string().trim().min(2, { error: NAME_TOO_SHORT }),
})

type Values = z.output<typeof schema>

type HarnessProps = {
  onValid: (values: Values) => void
  defaultName?: string
}

// A minimal consumer: one native input registered through the hook, plus the error text.
function Harness({ onValid, defaultName }: HarnessProps) {
  const form = useZodForm(schema, {
    defaultValues: { name: defaultName ?? '' },
  })
  const nameError = form.formState.errors.name?.message

  return (
    <form onSubmit={form.handleSubmit(onValid)} noValidate>
      <label htmlFor="name">Name</label>
      <input id="name" {...form.register('name')} />
      {nameError ? <p>{nameError}</p> : null}
      <button type="submit">Send</button>
    </form>
  )
}

describe('useZodForm', () => {
  it('validates with the schema and submits parsed values', async () => {
    const onValid = vi.fn()
    const { user } = renderWithProviders(<Harness onValid={onValid} />)

    await user.type(screen.getByLabelText('Name'), '  Ada  ')
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(onValid).toHaveBeenCalledTimes(1)
    expect(onValid.mock.calls[0]?.[0]).toEqual({ name: 'Ada' })
  })

  it('surfaces the schema message and does not submit invalid values', async () => {
    const onValid = vi.fn()
    const { user } = renderWithProviders(<Harness onValid={onValid} />)

    await user.type(screen.getByLabelText('Name'), '   ')
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(await screen.findByText(NAME_TOO_SHORT)).toBeInTheDocument()
    expect(onValid).not.toHaveBeenCalled()
  })

  it('passes react-hook-form options through to useForm', () => {
    renderWithProviders(<Harness onValid={vi.fn()} defaultName="Grace" />)

    expect(screen.getByLabelText('Name')).toHaveValue('Grace')
  })
})
