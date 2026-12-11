// Test-only helpers for the product detail page: a frames stub, a catalog seed and a router.
import { vi } from 'vitest'
import { Route, Routes } from 'react-router'
import { catalogKeys } from '@/api/catalog/catalogKeys'
import { errorResponse } from '@/components/catalog/catalogTestApi'
import { renderWithProviders } from '@/test/render'
import type { Product } from '@/types/catalog'
import { ProductDetailPage } from './ProductDetailPage'

export const PRODUCT_ID = 'ast_00007'
export const FRAME_COUNT = 36

export const oakBench: Product = {
  id: PRODUCT_ID,
  name: 'Oak bench',
  project: 'Hall',
  status: 'approved',
  createdAt: '2026-12-01T10:00:00Z',
  imageUrl: `http://localhost:8000/img/assets/${PRODUCT_ID}.png`,
}

export function framesBody(productId: string, count = FRAME_COUNT) {
  return {
    product_id: productId,
    frames: Array.from({ length: count }, (_, index) => ({
      index,
      angle: index * 10,
      url: `/img/frames/${productId}/${index}.png`,
      width: 1920,
      height: 1920,
    })),
  }
}

// Answers the frames route with `respond`; any other API path is a 404.
export function stubFrames(respond: (productId: string) => Response) {
  const fetchMock = vi.fn(async (input: string) => {
    const match = /^\/api\/products\/([^/]+)\/frames$/.exec(
      new URL(String(input)).pathname,
    )
    if (!match?.[1]) return errorResponse(404)
    return respond(decodeURIComponent(match[1]))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// Renders the page at `route`. A non-null `cached` product is seeded into the catalog cache.
export function renderPage(route: string, cached: Product | null = oakBench) {
  const result = renderWithProviders(
    <Routes>
      <Route path="/products/:productId" element={<ProductDetailPage />} />
      <Route path="/" element={<p>Catalog page</p>} />
    </Routes>,
    { route },
  )
  if (cached) {
    result.queryClient.setQueryData(catalogKeys.list(''), {
      pages: [{ items: [cached], nextCursor: null, total: 1 }],
      pageParams: [null],
    })
  }
  return result
}
