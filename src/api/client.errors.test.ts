import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { ApiError, isApiError } from './errors'
import { createApiClient } from './client'

const TIMEOUT_MS = 1000
const userSchema = z.object({ id: z.number(), name: z.string() })

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

// Resolves only through the abort signal, like a request that never completes.
function hangingFetch(_url: string, init?: RequestInit): Promise<Response> {
  return new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () =>
      reject(new DOMException('The operation was aborted.', 'AbortError')),
    )
  })
}

function setup(
  fetchImpl: (url: string, init?: RequestInit) => Promise<Response>,
) {
  const fetchMock = vi.fn(fetchImpl)
  vi.stubGlobal('fetch', fetchMock)
  const client = createApiClient({
    baseUrl: '/mock-api',
    timeoutMs: TIMEOUT_MS,
  })
  return { client, fetchMock }
}

describe('createApiClient errors', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('maps http errors', async () => {
    const { client } = setup(async () =>
      jsonResponse({ message: 'Email already taken' }, 409),
    )

    const error = await client.get('/users/1', userSchema).catch((e) => e)

    expect(isApiError(error)).toBe(true)
    expect(error).toMatchObject({
      kind: 'http',
      status: 409,
      message: 'Email already taken',
      url: '/mock-api/users/1',
    })
  })

  it('falls back to the status text when the error body has no message', async () => {
    const { client } = setup(
      async () =>
        new Response('<html>gateway</html>', {
          status: 500,
          statusText: 'Internal Server Error',
        }),
    )

    await expect(client.get('/users/1', userSchema)).rejects.toMatchObject({
      kind: 'http',
      status: 500,
      message: 'Internal Server Error',
    })
  })

  it('times out', async () => {
    vi.useFakeTimers()
    const { client } = setup(hangingFetch)

    const promise = client.get('/users/1', userSchema)
    const assertion = expect(promise).rejects.toMatchObject({ kind: 'timeout' })
    await vi.advanceTimersByTimeAsync(TIMEOUT_MS)

    await assertion
  })

  it('aborts via caller signal', async () => {
    const { client } = setup(hangingFetch)
    const controller = new AbortController()

    const promise = client.get('/users/1', userSchema, {
      signal: controller.signal,
    })
    controller.abort()

    await expect(promise).rejects.toMatchObject({ kind: 'aborted' })
  })

  it('rejects an already-aborted signal without calling fetch', async () => {
    const { client, fetchMock } = setup(hangingFetch)
    const controller = new AbortController()
    controller.abort()

    await expect(
      client.get('/users/1', userSchema, { signal: controller.signal }),
    ).rejects.toMatchObject({ kind: 'aborted' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('maps network failures', async () => {
    const { client } = setup(async () => {
      throw new TypeError('Failed to fetch')
    })

    await expect(client.get('/users/1', userSchema)).rejects.toMatchObject({
      kind: 'network',
    })
  })

  it('leaves no timer behind after a successful request', async () => {
    vi.useFakeTimers()
    const { client } = setup(async () => jsonResponse({ id: 1, name: 'Ada' }))

    await client.get('/users/1', userSchema)

    expect(vi.getTimerCount()).toBe(0)
  })

  it('rejects malformed json', async () => {
    const { client } = setup(async () => new Response('<html>oops'))

    const error = await client.get('/users/1', userSchema).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ kind: 'invalid-response' })
    expect(error.message).not.toContain('<html>')
  })

  it('rejects schema mismatch with issue paths only', async () => {
    const { client } = setup(async () =>
      jsonResponse({ id: 'secret-value', name: 'Ada' }),
    )

    const error = await client.get('/users/1', userSchema).catch((e) => e)

    expect(error).toMatchObject({ kind: 'invalid-response' })
    expect(error.message).toContain('id')
    expect(error.message).not.toContain('secret-value')
  })
})
