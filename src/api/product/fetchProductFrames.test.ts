import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchProductFrames } from './fetchProductFrames'

const DEFAULT_BASE = 'http://localhost:8000'

function frame(overrides: Record<string, unknown> = {}) {
  return {
    index: 0,
    angle: 0,
    url: '/img/frames/ast_00007/0.png',
    width: 1920,
    height: 1920,
    ...overrides,
  }
}

function stubResponse(body: unknown, status = 200) {
  const fetchMock = vi.fn<(url: string) => Promise<Response>>(
    async () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function requestedUrl(fetchMock: ReturnType<typeof stubResponse>): string {
  return String(fetchMock.mock.calls[0]?.[0])
}

describe('fetchProductFrames', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('requests the frames of the product id', async () => {
    const fetchMock = stubResponse({ product_id: 'ast_00007', frames: [] })

    await fetchProductFrames('ast_00007')

    expect(requestedUrl(fetchMock)).toBe(
      `${DEFAULT_BASE}/api/products/ast_00007/frames`,
    )
  })

  it('encodes the product id in the request path', async () => {
    const fetchMock = stubResponse({ product_id: 'a b', frames: [] })

    await fetchProductFrames('a b')

    expect(requestedUrl(fetchMock)).toBe(
      `${DEFAULT_BASE}/api/products/a%20b/frames`,
    )
  })

  it('sorts by index and resolves each frame url against the API origin', async () => {
    stubResponse({
      product_id: 'ast_00007',
      frames: [
        frame({ index: 2, angle: 20, url: '/img/frames/ast_00007/2.png' }),
        frame({ index: 0, angle: 0, url: '/img/frames/ast_00007/0.png' }),
        frame({ index: 1, angle: 10, url: '/img/frames/ast_00007/1.png' }),
      ],
    })

    const frames = await fetchProductFrames('ast_00007')

    expect(frames).toEqual([
      {
        index: 0,
        angle: 0,
        url: `${DEFAULT_BASE}/img/frames/ast_00007/0.png`,
      },
      {
        index: 1,
        angle: 10,
        url: `${DEFAULT_BASE}/img/frames/ast_00007/1.png`,
      },
      {
        index: 2,
        angle: 20,
        url: `${DEFAULT_BASE}/img/frames/ast_00007/2.png`,
      },
    ])
  })

  it('returns an empty list when the product has no frames', async () => {
    stubResponse({ product_id: 'ast_00007', frames: [] })

    await expect(fetchProductFrames('ast_00007')).resolves.toEqual([])
  })

  it('reports an unknown product as an http error with status 404', async () => {
    stubResponse(
      { error: { code: 'not_found', message: 'no such product' } },
      404,
    )

    await expect(fetchProductFrames('ast_99999')).rejects.toMatchObject({
      kind: 'http',
      status: 404,
    })
  })

  it.each([
    ['a missing frames key', { product_id: 'ast_00007' }],
    [
      'an absolute url',
      {
        product_id: 'ast_00007',
        frames: [frame({ url: 'https://cdn.test/0.png' })],
      },
    ],
    [
      'a protocol-relative url',
      { product_id: 'ast_00007', frames: [frame({ url: '//cdn.test/0.png' })] },
    ],
    [
      'a negative index',
      { product_id: 'ast_00007', frames: [frame({ index: -1 })] },
    ],
    [
      'an angle above 359',
      { product_id: 'ast_00007', frames: [frame({ angle: 360 })] },
    ],
    [
      'a fractional angle',
      { product_id: 'ast_00007', frames: [frame({ angle: 10.5 })] },
    ],
  ])(
    'rejects malformed frame lists with %s as invalid-response',
    async (_case, body) => {
      stubResponse(body)

      await expect(fetchProductFrames('ast_00007')).rejects.toMatchObject({
        kind: 'invalid-response',
      })
    },
  )
})
