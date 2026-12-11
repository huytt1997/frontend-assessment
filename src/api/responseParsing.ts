import { z } from 'zod'
import { ApiError } from './errors'

// Runtime validation of API responses (data-integrity §1). Failures become ApiError values,
// never uncaught exceptions, and messages never echo the body (security §2).
const ERROR_BODY_SCHEMA = z.object({ message: z.string() })

export function httpError(
  response: Response,
  url: string,
  text: string,
): ApiError {
  const parsed = ERROR_BODY_SCHEMA.safeParse(parseJsonOrUndefined(text))
  const message = parsed.success
    ? parsed.data.message
    : response.statusText || `HTTP ${response.status}`
  return new ApiError('http', url, message, { status: response.status })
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
