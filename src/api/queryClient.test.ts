import { describe, expect, it } from 'vitest'
import { ApiError } from './errors'
import {
  createQueryClient,
  MAX_QUERY_RETRIES,
  retryDelay,
  shouldRetry,
} from './queryClient'

const FIRST_FAILURE = 1
const RATE_LIMIT_STATUS = 429
const RETRY_AFTER_MS = 2000
const BACKOFF_BASE_MS = 1000
const BACKOFF_CAP_MS = 30_000

function apiError(
  kind: ConstructorParameters<typeof ApiError>[0],
  status?: number,
  retryAfterMs?: number,
) {
  return new ApiError(kind, '/mock-api/users', 'failed', {
    status,
    retryAfterMs,
  })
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

  it('retries 429 up to MAX_QUERY_RETRIES times', () => {
    const rateLimited = apiError('http', RATE_LIMIT_STATUS, RETRY_AFTER_MS)

    expect(shouldRetry(FIRST_FAILURE, rateLimited)).toBe(true)
    expect(shouldRetry(MAX_QUERY_RETRIES + 1, rateLimited)).toBe(false)
  })
})

describe('retryDelay', () => {
  it('retries 429 after Retry-After', () => {
    const rateLimited = apiError('http', RATE_LIMIT_STATUS, RETRY_AFTER_MS)

    expect(retryDelay(FIRST_FAILURE, rateLimited)).toBe(RETRY_AFTER_MS)
  })

  it('backs off exponentially without Retry-After, capped at 30 seconds', () => {
    expect(retryDelay(1, new Error('boom'))).toBe(BACKOFF_BASE_MS * 2)
    expect(retryDelay(2, new Error('boom'))).toBe(BACKOFF_BASE_MS * 4)
    expect(retryDelay(10, new Error('boom'))).toBe(BACKOFF_CAP_MS)
  })
})

describe('createQueryClient', () => {
  it('uses the shouldRetry policy for queries', () => {
    const queryClient = createQueryClient()

    expect(queryClient.getDefaultOptions().queries?.retry).toBe(shouldRetry)
  })
})
