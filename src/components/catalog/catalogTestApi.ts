// Test-only helpers for the catalog: a stubbed backend, a jsdom viewport and a URL probe.
import { vi } from 'vitest'

export const API_BASE_URL = 'http://localhost:8000'

export function assetWire(index: number, name = `Chair ${index}`) {
  const id = `ast_${String(index).padStart(5, '0')}`
  return {
    id,
    name,
    project: 'Hall',
    status: 'approved',
    created_at: '2026-12-01T10:00:00Z',
    width: 500,
    height: 500,
    url: `/img/assets/${id}.png`,
  }
}

export function wirePage(
  items: ReturnType<typeof assetWire>[],
  nextCursor: string | null,
  total: number,
) {
  return { items, next_cursor: nextCursor, total }
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export function errorResponse(status: number): Response {
  return jsonResponse({ error: { code: 'failed', message: 'boom' } }, status)
}

export type CatalogHandler = (url: URL) => Response | Promise<Response>

// Routes every /api/assets call through `handler`; the returned mock records each URL.
export function stubCatalogApi(handler: CatalogHandler) {
  const fetchMock = vi.fn<(url: string) => Promise<Response>>(async (input) =>
    handler(new URL(String(input))),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function requestedQueries(fetchMock: { mock: { calls: unknown[][] } }) {
  return fetchMock.mock.calls.map(([input]) => new URL(String(input)))
}

// jsdom has no layout: the grid reads its width from clientWidth and the window height.
export function setViewport(width: number, height: number) {
  vi.stubGlobal('innerHeight', height)
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => width,
  })
}

export function resetViewport() {
  vi.unstubAllGlobals()
  Reflect.deleteProperty(HTMLElement.prototype, 'clientWidth')
}
