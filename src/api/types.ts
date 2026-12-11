import type { ZodType } from 'zod'
import type { QueryParams } from './buildUrl'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

// Options every call accepts. The response schema is passed separately so it is never optional.
export type CallOptions = {
  query?: QueryParams
  headers?: Record<string, string>
  signal?: AbortSignal
  timeoutMs?: number
}

export type BodyCallOptions = CallOptions & { body?: unknown }

export type RequestOptions<T> = BodyCallOptions & {
  method?: HttpMethod
  schema: ZodType<T>
}

export type ApiClient = {
  get<T>(path: string, schema: ZodType<T>, options?: CallOptions): Promise<T>
  delete<T>(path: string, schema: ZodType<T>, options?: CallOptions): Promise<T>
  post<T>(
    path: string,
    schema: ZodType<T>,
    options?: BodyCallOptions,
  ): Promise<T>
  put<T>(
    path: string,
    schema: ZodType<T>,
    options?: BodyCallOptions,
  ): Promise<T>
  patch<T>(
    path: string,
    schema: ZodType<T>,
    options?: BodyCallOptions,
  ): Promise<T>
}

export type ApiClientConfig = {
  baseUrl: string
  timeoutMs: number
  fetchFn?: typeof fetch
}
