import type { ReactNode } from 'react'
import {
  QueryClient,
  QueryClientProvider,
  type InfiniteData,
} from '@tanstack/react-query'
import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { catalogKeys } from '@/api/catalog/catalogKeys'
import type { Product, ProductPage } from '@/types/catalog'
import { useCachedProduct } from './useCachedProduct'

function product(id: string): Product {
  return {
    id,
    name: `Chair ${id}`,
    project: 'Hall',
    status: 'approved',
    createdAt: '2026-12-01T10:00:00Z',
    imageUrl: `http://localhost:8000/img/assets/${id}.png`,
  }
}

function page(items: Product[]): ProductPage {
  return { items, nextCursor: null, total: items.length }
}

// Seeds the catalog cache under the given search, then renders the hook against it.
function renderCachedProduct(
  productId: string,
  seeded: Array<[string, InfiniteData<ProductPage>]>,
) {
  const queryClient = new QueryClient()
  for (const [query, data] of seeded) {
    queryClient.setQueryData(catalogKeys.list(query), data)
  }
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(() => useCachedProduct(productId), { wrapper })
}

describe('useCachedProduct', () => {
  it('returns the product from the unfiltered catalog', () => {
    const { result } = renderCachedProduct('ast_00002', [
      [
        '',
        {
          pages: [page([product('ast_00001'), product('ast_00002')])],
          pageParams: [null],
        },
      ],
    ])

    expect(result.current).toEqual(product('ast_00002'))
  })

  it('finds a product on a later page', () => {
    const { result } = renderCachedProduct('ast_00100', [
      [
        '',
        {
          pages: [page([product('ast_00200')]), page([product('ast_00100')])],
          pageParams: [null, 'cursor-1'],
        },
      ],
    ])

    expect(result.current).toEqual(product('ast_00100'))
  })

  it('finds a product that is only cached under a search', () => {
    const { result } = renderCachedProduct('ast_00009', [
      ['oak', { pages: [page([product('ast_00009')])], pageParams: [null] }],
    ])

    expect(result.current).toEqual(product('ast_00009'))
  })

  it('returns undefined for an id that is not cached', () => {
    const { result } = renderCachedProduct('ast_77777', [
      ['', { pages: [page([product('ast_00001')])], pageParams: [null] }],
    ])

    expect(result.current).toBeUndefined()
  })

  it('returns undefined on a cold deep link when the catalog was never loaded', () => {
    const { result } = renderCachedProduct('ast_00007', [])

    expect(result.current).toBeUndefined()
  })
})
