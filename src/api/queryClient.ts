import { QueryClient } from '@tanstack/react-query'
import { isApiError } from './errors'

// Retries after the first attempt: total attempts = 1 + MAX_QUERY_RETRIES.
export const MAX_QUERY_RETRIES = 2
export const DEFAULT_STALE_TIME_MS = 30_000

const HTTP_CLIENT_ERROR_MIN = 400
const HTTP_SERVER_ERROR_MIN = 500

// failureCount is 1 after the first failed attempt, so "<= MAX" allows the retries.
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount > MAX_QUERY_RETRIES) return false
  if (isApiError(error)) {
    if (error.kind === 'aborted' || error.kind === 'invalid-response')
      return false
    if (error.kind === 'http' && isClientError(error.status)) return false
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

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry, staleTime: DEFAULT_STALE_TIME_MS },
    },
  })
}
