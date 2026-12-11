import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProductPage } from './fetchProductPage'

const DEFAULT_BASE = 'http://localhost:8000'

function asset(overrides: Record<string, unknown> = {}) {
  return {
    id: 'ast_00042',
    name: 'Oak bench',
    project: 'Hall',
    status: 'approved',
    created_at: '2026-12-01T10:00:00Z',
    width: 500,
    height: 500,
    url: '/img/assets/ast_00042.png',
    ...overrides,
  }
}

function stubPage(body: unknown) {
  const fetchMock = vi.fn<(url: string) => Promise<Response>>(
    async () =>
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function requestedUrl(fetchMock: ReturnType<typeof stubPage>): string {
  return String(fetchMock.mock.calls[0]?.[0])
}

describe('fetchProductPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('omits q and cursor when there is no query and no cursor', async () => {
    const fetchMock = stubPage({ items: [], next_cursor: null, total: 0 })

    await fetchProductPage({ query: '', cursor: null })

    expect(requestedUrl(fetchMock)).toBe(`${DEFAULT_BASE}/api/assets?limit=48`)
  })

  it('sends q and cursor when both are set', async () => {
    const fetchMock = stubPage({ items: [], next_cursor: null, total: 0 })

    await fetchProductPage({ query: 'oak', cursor: 'abc' })

    expect(requestedUrl(fetchMock)).toBe(
      `${DEFAULT_BASE}/api/assets?limit=48&q=oak&cursor=abc`,
    )
  })

  it('maps a wire item to a Product with an absolute image URL', async () => {
    stubPage({ items: [asset()], next_cursor: 'next-1', total: 10000 })

    const page = await fetchProductPage({ query: '', cursor: null })

    expect(page).toEqual({
      items: [
        {
          id: 'ast_00042',
          name: 'Oak bench',
          project: 'Hall',
          status: 'approved',
          createdAt: '2026-12-01T10:00:00Z',
          imageUrl: `${DEFAULT_BASE}/img/assets/ast_00042.png`,
        },
      ],
      nextCursor: 'next-1',
      total: 10000,
    })
  })

  it.each([
    ['a missing next_cursor', { items: [], total: 0 }],
    [
      'a non-relative url',
      {
        items: [asset({ url: 'https://cdn.test/a.png' })],
        next_cursor: null,
        total: 1,
      },
    ],
    [
      'a protocol-relative url',
      {
        items: [asset({ url: '//cdn.test/a.png' })],
        next_cursor: null,
        total: 1,
      },
    ],
    [
      'an unknown status',
      { items: [asset({ status: 'published' })], next_cursor: null, total: 1 },
    ],
  ])(
    'rejects a malformed page with %s as invalid-response',
    async (_case, body) => {
      stubPage(body)

      await expect(
        fetchProductPage({ query: '', cursor: null }),
      ).rejects.toMatchObject({ kind: 'invalid-response' })
    },
  )
})
