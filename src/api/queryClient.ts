import { QueryClient } from '@tanstack/react-query'
import { isApiError } from './errors'

// Retries after the first attempt: total attempts = 1 + MAX_QUERY_RETRIES.
export const MAX_QUERY_RETRIES = 2
export const DEFAULT_STALE_TIME_MS = 30_000

const HTTP_CLIENT_ERROR_MIN = 400
const HTTP_SERVER_ERROR_MIN = 500
// 429 is a 4xx, but the server asks us to come back later, so it is retried.
const HTTP_TOO_MANY_REQUESTS = 429
const BACKOFF_BASE_MS = 1000
const BACKOFF_CAP_MS = 30_000

// failureCount is 1 after the first failed attempt, so "<= MAX" allows the retries.
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount > MAX_QUERY_RETRIES) return false
  if (isApiError(error)) {
    if (error.kind === 'aborted' || error.kind === 'invalid-response')
      return false
    if (
      error.kind === 'http' &&
      isClientError(error.status) &&
      error.status !== HTTP_TOO_MANY_REQUESTS
    )
      return false
  }
  return true
}

function isClientError(status: number | undefined): boolean {
  return (
    status !== undefined &&
    status >= HTTP_CLIENT_ERROR_MIN &&
    status < HTTP_SERVER_ERROR_MIN
  )
}

// Honours the server's Retry-After when it was sent, else exponential backoff.
export function retryDelay(failureCount: number, error: unknown): number {
  if (isApiError(error) && error.retryAfterMs !== undefined)
    return error.retryAfterMs
  return Math.min(BACKOFF_BASE_MS * 2 ** failureCount, BACKOFF_CAP_MS)
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        retryDelay,
        staleTime: DEFAULT_STALE_TIME_MS,
      },
    },
  })
}
