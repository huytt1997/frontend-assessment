// Every failure of an API call is one of these kinds (AC-05..AC-07). Callers branch on `kind`.
export type ApiErrorKind =
  'http' | 'timeout' | 'aborted' | 'network' | 'invalid-response'

export type ApiErrorInit = { status?: number }

// The message is safe to show or log: it never carries response bodies, headers or submitted values.
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly url: string

  constructor(
    kind: ApiErrorKind,
    url: string,
    message: string,
    init: ApiErrorInit = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.url = url
    this.status = init.status
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError
}
