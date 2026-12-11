import { describe, expect, it } from 'vitest'
import { ApiError } from './errors'
import {
  createQueryClient,
  MAX_QUERY_RETRIES,
  shouldRetry,
} from './queryClient'

const FIRST_FAILURE = 1

function apiError(
  kind: ConstructorParameters<typeof ApiError>[0],
  status?: number,
) {
  return new ApiError(kind, '/mock-api/users', 'failed', { status })
}

describe('shouldRetry policy', () => {
  it('retries transient failures up to MAX_QUERY_RETRIES times', () => {
    expect(MAX_QUERY_RETRIES).toBe(2)
    expect(shouldRetry(FIRST_FAILURE, apiError('timeout'))).toBe(true)
    expect(shouldRetry(2, apiError('network'))).toBe(true)
    expect(shouldRetry(3, apiError('timeout'))).toBe(false)
  })

  it('retries server errors and unknown errors', () => {
    expect(shouldRetry(FIRST_FAILURE, apiError('http', 503))).toBe(true)
    expect(shouldRetry(FIRST_FAILURE, new Error('boom'))).toBe(true)
  })

  it('does not retry client (4xx) http errors', () => {
    expect(shouldRetry(FIRST_FAILURE, apiError('http', 404))).toBe(false)
    expect(shouldRetry(FIRST_FAILURE, apiError('http', 409))).toBe(false)
  })

  it('does not retry aborted or invalid-response errors', () => {
    expect(shouldRetry(FIRST_FAILURE, apiError('aborted'))).toBe(false)
    expect(shouldRetry(FIRST_FAILURE, apiError('invalid-response'))).toBe(false)
  })
})

describe('createQueryClient', () => {
  it('uses the shouldRetry policy for queries', () => {
    const queryClient = createQueryClient()

    expect(queryClient.getDefaultOptions().queries?.retry).toBe(shouldRetry)
  })
})
