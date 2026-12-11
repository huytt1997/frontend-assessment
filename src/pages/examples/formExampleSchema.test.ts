import { describe, expect, it } from 'vitest'
import { contactRequestSchema } from './formExampleSchema'

const VALID = {
  name: 'Ada Example',
  email: 'ada@example.com',
  topic: 'support',
  priority: 'high',
  message: 'Please check my order status.',
  acceptTerms: true,
}

// Returns the first message reported for `field`, or undefined when that field is valid.
function messageFor(
  input: Record<string, unknown>,
  field: string,
): string | undefined {
  const result = contactRequestSchema.safeParse(input)
  if (result.success) return undefined
  return result.error.issues.find((issue) => issue.path[0] === field)?.message
}

describe('contactRequestSchema', () => {
  it('accepts valid input', () => {
    const result = contactRequestSchema.safeParse(VALID)

    expect(result.success).toBe(true)
    if (result.success) expect(result.data).toEqual(VALID)
  })

  it('trims the name and message before the length checks', () => {
    const result = contactRequestSchema.safeParse({
      ...VALID,
      name: '  Al  ',
      message: '  0123456789  ',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.name).toBe('Al')
      expect(result.data.message).toBe('0123456789')
    }
  })

  it('rejects each invalid field at its boundary', () => {
    const cases: Array<{
      field: string
      input: Record<string, unknown>
      message: string | undefined
    }> = [
      {
        field: 'name',
        input: { name: 'A' },
        message: 'Name must be at least 2 characters',
      },
      { field: 'name', input: { name: 'Al' }, message: undefined },
      {
        field: 'name',
        input: { name: 'A'.repeat(80) },
        message: undefined,
      },
      {
        field: 'name',
        input: { name: 'A'.repeat(81) },
        message: 'Name must be 80 characters or fewer',
      },
      {
        field: 'name',
        input: { name: '     ' },
        message: 'Name must be at least 2 characters',
      },
      {
        field: 'email',
        input: { email: 'not-an-email' },
        message: 'Enter a valid email address',
      },
      {
        field: 'topic',
        input: { topic: 'sales' },
        message: 'Choose a topic',
      },
      {
        field: 'priority',
        input: { priority: 'urgent' },
        message: 'Choose a priority',
      },
      {
        field: 'message',
        input: { message: '012345678' },
        message: 'Message must be at least 10 characters',
      },
      {
        field: 'message',
        input: { message: '0123456789' },
        message: undefined,
      },
      {
        field: 'message',
        input: { message: 'x'.repeat(1001) },
        message: 'Message must be 1000 characters or fewer',
      },
      {
        field: 'acceptTerms',
        input: { acceptTerms: false },
        message: 'You must accept the terms',
      },
    ]

    for (const { field, input, message } of cases) {
      expect(messageFor({ ...VALID, ...input }, field), `${field}`).toBe(
        message,
      )
    }
  })
})
