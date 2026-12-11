import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import { catalogErrorMessage } from './catalogErrorMessage'

describe('catalogErrorMessage', () => {
  it('names the wait for a 429 with Retry-After', () => {
    const error = new ApiError('http', '/api/assets', 'Too many', {
      status: 429,
      retryAfterMs: 2000,
    })

    expect(catalogErrorMessage(error)).toBe(
      'The server is busy. Retrying in 2 seconds.',
    )
  })

  it('uses the singular for one second', () => {
    const error = new ApiError('http', '/api/assets', 'Too many', {
      status: 429,
      retryAfterMs: 1000,
    })

    expect(catalogErrorMessage(error)).toBe(
      'The server is busy. Retrying in 1 second.',
    )
  })

  it('shows the API message for other API errors', () => {
    const error = new ApiError('network', '/api/assets', 'Failed to fetch')

    expect(catalogErrorMessage(error)).toBe('Failed to fetch')
  })

  it('falls back to a generic message for unknown errors', () => {
    expect(catalogErrorMessage(new Error('secret detail'))).toBe(
      'Something went wrong. Please try again.',
    )
    expect(catalogErrorMessage(undefined)).toBe(
      'Something went wrong. Please try again.',
    )
  })
})
