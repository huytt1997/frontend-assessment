import { getEnv } from '@/config/env'
import { buildUrl } from './buildUrl'
import { ApiError } from './errors'
import { classifyFailure } from './failures'
import { startRequestControl, type RequestControl } from './requestControl'
import { httpError, parseBody } from './responseParsing'
import type { ApiClient, ApiClientConfig, RequestOptions } from './types'

// Raw fetch is confined to src/api (architecture-structure §4). UI code uses apiClient or hooks.
export function createApiClient(config: ApiClientConfig): ApiClient {
  const request = <T>(path: string, options: RequestOptions<T>) =>
    performRequest(config, path, options)

  return {
    get: (path, schema, options) =>
      request(path, { ...options, method: 'GET', schema }),
    delete: (path, schema, options) =>
      request(path, { ...options, method: 'DELETE', schema }),
    post: (path, schema, options) =>
      request(path, { ...options, method: 'POST', schema }),
    put: (path, schema, options) =>
      request(path, { ...options, method: 'PUT', schema }),
    patch: (path, schema, options) =>
      request(path, { ...options, method: 'PATCH', schema }),
  }
}

async function performRequest<T>(
  config: ApiClientConfig,
  path: string,
  options: RequestOptions<T>,
): Promise<T> {
  const url = buildUrl(config.baseUrl, path, options.query)
  const timeoutMs = options.timeoutMs ?? config.timeoutMs
  const control = startRequestControl(timeoutMs, options.signal)
  try {
    return await execute(config, url, options, control)
  } catch (error) {
    throw classifyFailure(error, url, timeoutMs, control)
  } finally {
    control.dispose()
  }
}

async function execute<T>(
  config: ApiClientConfig,
  url: string,
  options: RequestOptions<T>,
  control: RequestControl,
): Promise<T> {
  if (control.signal.aborted) {
    throw new ApiError('aborted', url, 'Request was aborted before it was sent')
  }
  const { method = 'GET', body, headers } = options
  const fetchFn = config.fetchFn ?? fetch
  const hasBody = body !== undefined
  const response = await fetchFn(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: hasBody ? JSON.stringify(body) : undefined,
    signal: control.signal,
  })
  const text = await response.text()
  if (!response.ok) throw httpError(response, url, text)
  return parseBody(options.schema, url, text)
}

// The default client reads env on first use, so importing this module never throws.
let defaultClient: ApiClient | undefined

function getDefaultClient(): ApiClient {
  if (defaultClient === undefined) {
    const env = getEnv()
    defaultClient = createApiClient({
      baseUrl: env.apiBaseUrl,
      timeoutMs: env.apiTimeoutMs,
    })
  }
  return defaultClient
}

export const apiClient: ApiClient = {
  get: (path, schema, options) => getDefaultClient().get(path, schema, options),
  delete: (path, schema, options) =>
    getDefaultClient().delete(path, schema, options),
  post: (path, schema, options) =>
    getDefaultClient().post(path, schema, options),
  put: (path, schema, options) => getDefaultClient().put(path, schema, options),
  patch: (path, schema, options) =>
    getDefaultClient().patch(path, schema, options),
}
