import { isApiError } from '@/api/errors'

const GENERIC_MESSAGE = 'Something went wrong. Please try again.'
const MILLISECONDS_PER_SECOND = 1000

// Copy for a failed catalog request. The message never shows raw response bodies (ApiError rules).
export function catalogErrorMessage(error: unknown): string {
  if (!isApiError(error)) return GENERIC_MESSAGE
  if (error.retryAfterMs !== undefined) {
    const seconds = Math.ceil(error.retryAfterMs / MILLISECONDS_PER_SECOND)
    const unit = seconds === 1 ? 'second' : 'seconds'
    return `The server is busy. Retrying in ${seconds} ${unit}.`
  }
  return error.message
}
