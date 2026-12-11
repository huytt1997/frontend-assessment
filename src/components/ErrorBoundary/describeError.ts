const UNKNOWN_ERROR_NAME = 'UnknownError'
const UNKNOWN_ERROR_MESSAGE = 'Non-Error value thrown'

export type ErrorSummary = { name: string; message: string }

// Wraps a thrown value (which may be anything) so callers always get an Error.
export function toError(error: unknown): Error {
  if (error instanceof Error) return error
  return new Error(UNKNOWN_ERROR_MESSAGE)
}

// Diagnostic metadata only: the name and message, never the error object or its payload (security §2).
export function describeError(error: unknown): ErrorSummary {
  if (error instanceof Error) {
    return { name: error.name, message: error.message }
  }
  return { name: UNKNOWN_ERROR_NAME, message: UNKNOWN_ERROR_MESSAGE }
}
