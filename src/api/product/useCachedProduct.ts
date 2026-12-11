import { useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { catalogKeys } from '@/api/catalog/catalogKeys'
import type { Product, ProductPage } from '@/types/catalog'

// Name, project and status come from the catalog cache (D-08). The lookup scans every cached
// catalog query, so a product seen under any search is found. A cold deep link finds nothing
// and the page shows the id alone. No request is made to look the product up.
export function useCachedProduct(productId: string): Product | undefined {
  const queryClient = useQueryClient()
  const entries = queryClient.getQueriesData<InfiniteData<ProductPage>>({
    queryKey: catalogKeys.all,
  })
  for (const [, data] of entries) {
    for (const page of data?.pages ?? []) {
      const found = page.items.find((item) => item.id === productId)
      if (found) return found
    }
  }
  return undefined
}
