import { assertNever } from '@/lib/assertNever'
import { ApiError, isApiError } from './errors'
import type { RequestControl } from './requestControl'

// Anything that is not already an ApiError came from fetch or the body stream:
// the abort reason decides between timeout, caller abort and network failure.
export function classifyFailure(
  error: unknown,
  url: string,
  timeoutMs: number,
  control: RequestControl,
): ApiError {
  if (isApiError(error)) return error
  const reason = control.abortReason()
  switch (reason) {
    case 'timeout':
      return new ApiError(
        'timeout',
        url,
        `Request timed out after ${timeoutMs} ms`,
      )
    case 'aborted':
      return new ApiError('aborted', url, 'Request was aborted')
    case undefined:
      return new ApiError('network', url, 'Network request failed')
    default:
      return assertNever(reason)
  }
}
