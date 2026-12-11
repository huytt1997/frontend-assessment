import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useProductCatalog } from './useProductCatalog'

const PAGE_SIZE = 48

function asset(index: number) {
  const id = `ast_${String(index).padStart(5, '0')}`
  return {
    id,
    name: `Chair ${index}`,
    project: 'Hall',
    status: 'approved',
    created_at: '2026-12-01T10:00:00Z',
    width: 500,
    height: 500,
    url: `/img/assets/${id}.png`,
  }
}

function range(start: number, count: number) {
  return Array.from({ length: count }, (_, offset) => asset(start + offset))
}

function stubPages(pages: Record<string, unknown>) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const cursor = new URL(String(input)).searchParams.get('cursor') ?? 'first'
    return new Response(JSON.stringify(pages[cursor]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderCatalog(query: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(() => useProductCatalog(query), { wrapper })
}

describe('useProductCatalog', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads the next page with its cursor and stops after the last page', async () => {
    const fetchMock = stubPages({
      first: { items: range(1, PAGE_SIZE), next_cursor: 'c2', total: 96 },
      c2: {
        items: range(PAGE_SIZE + 1, PAGE_SIZE),
        next_cursor: null,
        total: 96,
      },
    })
    const { result } = renderCatalog('')

    await waitFor(() => expect(result.current.status).toBe('success'))
    expect(result.current.products).toHaveLength(PAGE_SIZE)
    expect(result.current.total).toBe(96)
    expect(result.current.hasNextPage).toBe(true)

    result.current.fetchNextPage()
    await waitFor(() => expect(result.current.products).toHaveLength(96))

    expect(result.current.hasNextPage).toBe(false)
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
      expect.stringContaining('limit=48'),
      expect.stringContaining('cursor=c2'),
    ])
  })

  it('does not start a second request for a page already in flight', async () => {
    const fetchMock = stubPages({
      first: { items: range(1, PAGE_SIZE), next_cursor: 'c2', total: 96 },
      c2: {
        items: range(PAGE_SIZE + 1, PAGE_SIZE),
        next_cursor: null,
        total: 96,
      },
    })
    const { result } = renderCatalog('')
    await waitFor(() => expect(result.current.hasNextPage).toBe(true))

    result.current.fetchNextPage()
    result.current.fetchNextPage()
    await waitFor(() => expect(result.current.products).toHaveLength(96))

    const cursorRequests = fetchMock.mock.calls.filter(([url]) =>
      String(url).includes('cursor=c2'),
    )
    expect(cursorRequests).toHaveLength(1)
  })

  it('dedupes products across pages', async () => {
    stubPages({
      first: { items: range(1, PAGE_SIZE), next_cursor: 'c2', total: 96 },
      c2: {
        items: [asset(PAGE_SIZE), ...range(PAGE_SIZE + 1, PAGE_SIZE - 1)],
        next_cursor: null,
        total: 96,
      },
    })
    const { result } = renderCatalog('')

    await waitFor(() => expect(result.current.hasNextPage).toBe(true))
    result.current.fetchNextPage()
    await waitFor(() => expect(result.current.products).toHaveLength(95))

    const ids = result.current.products.map((product) => product.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
