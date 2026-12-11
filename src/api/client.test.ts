import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { apiClient, createApiClient } from './client'

const userSchema = z.object({ id: z.number(), name: z.string() })

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function setup(response: Response = jsonResponse({ id: 1, name: 'Ada' })) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  const client = createApiClient({ baseUrl: '/mock-api', timeoutMs: 1000 })
  return { client, fetchMock }
}

describe('createApiClient success path', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('gets and validates json', async () => {
    const { client, fetchMock } = setup()

    await expect(client.get('/users/1', userSchema)).resolves.toEqual({
      id: 1,
      name: 'Ada',
    })
    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/mock-api/users/1')
    expect(init?.method).toBe('GET')
  })

  it('serializes query params into the request url', async () => {
    const { client, fetchMock } = setup()

    await client.get('/users', userSchema, { query: { page: 2, q: 'a b' } })

    expect(fetchMock.mock.calls[0][0]).toBe('/mock-api/users?page=2&q=a+b')
  })

  it('sends json body', async () => {
    const { client, fetchMock } = setup()

    await client.post('/users', userSchema, { body: { name: 'Ada' } })

    const [, init] = fetchMock.mock.calls[0]
    expect(init?.method).toBe('POST')
    expect(new Headers(init?.headers).get('Content-Type')).toBe(
      'application/json',
    )
    expect(init?.body).toBe('{"name":"Ada"}')
  })

  it('handles 204 as undefined when the schema accepts it', async () => {
    const { client } = setup(new Response(null, { status: 204 }))

    await expect(
      client.delete('/users/1', z.undefined()),
    ).resolves.toBeUndefined()
  })

  it('default apiClient reads the base url from env', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ id: 2, name: 'Grace' }))
    vi.stubGlobal('fetch', fetchMock)

    await apiClient.get('/users/2', userSchema)

    expect(fetchMock.mock.calls[0][0]).toBe('http://localhost:8000/users/2')
  })
})
