import { useInfiniteQuery } from '@tanstack/react-query'
import { uniqueBy } from '@/lib/data'
import type { Product } from '@/types/catalog'
import { catalogKeys } from './catalogKeys'
import { fetchProductPage } from './fetchProductPage'

export type ProductCatalog = {
  products: Product[]
  total: number | undefined
  status: 'pending' | 'error' | 'success'
  error: unknown
  hasNextPage: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  fetchNextPage: () => void
  refetch: () => void
}

// Pages are appended in order. A repeated id (a product added between two page requests)
// is kept once, because duplicate React keys would break the grid.
export function useProductCatalog(query: string): ProductCatalog {
  const catalog = useInfiniteQuery({
    queryKey: catalogKeys.list(query),
    queryFn: ({ pageParam, signal }) =>
      fetchProductPage({ query, cursor: pageParam, signal }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  })
  const pages = catalog.data?.pages ?? []
  const lastPage = pages.at(-1)

  return {
    products: uniqueBy(
      pages.flatMap((page) => page.items),
      (product) => product.id,
    ),
    total: lastPage?.total,
    status: catalog.status,
    error: catalog.error,
    hasNextPage: catalog.hasNextPage,
    isFetchingNextPage: catalog.isFetchingNextPage,
    isFetchNextPageError: catalog.isFetchNextPageError,
    // cancelRefetch: false joins a page request already in flight instead of cancelling it.
    fetchNextPage: () => {
      void catalog.fetchNextPage({ cancelRefetch: false })
    },
    refetch: () => {
      void catalog.refetch()
    },
  }
}
