import { z } from 'zod'
import { ApiError } from './errors'

// Runtime validation of API responses (data-integrity §1). Failures become ApiError values,
// never uncaught exceptions, and messages never echo the body (security §2).
// The backend sends {"error":{"code","message"}}; the legacy {"message"} shape is still accepted.
const BACKEND_ERROR_SCHEMA = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
})
const LEGACY_ERROR_SCHEMA = z.object({ message: z.string() })
const MILLISECONDS_PER_SECOND = 1000
const WHOLE_SECONDS_PATTERN = /^\d+$/

export function httpError(
  response: Response,
  url: string,
  text: string,
): ApiError {
  const json = parseJsonOrUndefined(text)
  const backend = BACKEND_ERROR_SCHEMA.safeParse(json)
  const legacy = LEGACY_ERROR_SCHEMA.safeParse(json)
  const retryAfterMs = parseRetryAfterMs(response.headers.get('Retry-After'))
  if (backend.success) {
    return new ApiError('http', url, backend.data.error.message, {
      status: response.status,
      code: backend.data.error.code,
      retryAfterMs,
    })
  }
  const message = legacy.success
    ? legacy.data.message
    : response.statusText || `HTTP ${response.status}`
  return new ApiError('http', url, message, {
    status: response.status,
    retryAfterMs,
  })
}

// Retry-After is delay-seconds here; HTTP-date values and junk are ignored.
function parseRetryAfterMs(value: string | null): number | undefined {
  if (value === null || !WHOLE_SECONDS_PATTERN.test(value)) return undefined
  return Number(value) * MILLISECONDS_PER_SECOND
}

// An empty body parses as undefined, so z.undefined() accepts 204 No Content.
export function parseBody<T>(
  schema: z.ZodType<T>,
  url: string,
  text: string,
): T {
  const json = text === '' ? undefined : parseJson(text, url)
  const result = schema.safeParse(json)
  if (!result.success) {
    const paths = result.error.issues
      .map((issue) => issue.path.map(String).join('.') || '(root)')
      .join(', ')
    throw new ApiError(
      'invalid-response',
      url,
      `Response failed validation at: ${paths}`,
    )
  }
  return result.data
}

function parseJson(text: string, url: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    // JSON.parse messages can echo part of the body, so the message is fixed.
    throw new ApiError(
      'invalid-response',
      url,
      'Response body is not valid JSON',
    )
  }
}

// Error bodies are optional: a non-JSON error body falls back to the status text.
function parseJsonOrUndefined(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
