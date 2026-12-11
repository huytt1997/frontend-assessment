import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { createApiClient } from './client'

// Backend error envelope and Retry-After handling (AC-05). Split from client.errors.test.ts,
// which is at the 150-line ceiling.
const userSchema = z.object({ id: z.number(), name: z.string() })

function jsonResponse(
  body: unknown,
  status: number,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

function setup(
  fetchImpl: (url: string, init?: RequestInit) => Promise<Response>,
) {
  vi.stubGlobal('fetch', vi.fn(fetchImpl))
  return createApiClient({ baseUrl: '/mock-api', timeoutMs: 1000 })
}

describe('createApiClient backend errors', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('parses backend error bodies and Retry-After', async () => {
    const client = setup(async () =>
      jsonResponse(
        { error: { code: 'conflict', message: 'already done' } },
        409,
      ),
    )

    await expect(client.get('/users/1', userSchema)).rejects.toMatchObject({
      kind: 'http',
      status: 409,
      code: 'conflict',
      message: 'already done',
    })
  })

  it('reads Retry-After seconds from a 429 response', async () => {
    const client = setup(async () =>
      jsonResponse(
        { error: { code: 'rate_limited', message: 'Too many requests' } },
        429,
        { 'Retry-After': '2' },
      ),
    )

    await expect(client.get('/users/1', userSchema)).rejects.toMatchObject({
      kind: 'http',
      status: 429,
      retryAfterMs: 2000,
    })
  })

  it('ignores a Retry-After header that is not whole seconds', async () => {
    const client = setup(async () =>
      jsonResponse({ message: 'busy' }, 429, { 'Retry-After': 'abc' }),
    )

    const error = await client.get('/users/1', userSchema).catch((e) => e)

    expect(error).toMatchObject({ kind: 'http', status: 429 })
    expect(error.retryAfterMs).toBeUndefined()
  })
})
