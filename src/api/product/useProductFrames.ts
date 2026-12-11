import { useQuery } from '@tanstack/react-query'
import { fetchProductFrames } from './fetchProductFrames'
import { productKeys } from './productKeys'

// A product's frames do not change while the page is open, so the list is never refetched on
// its own. Retry is an explicit action in the viewer.
export function useProductFrames(productId: string) {
  return useQuery({
    queryKey: productKeys.frames(productId),
    queryFn: ({ signal }) => fetchProductFrames(productId, signal),
    staleTime: Infinity,
  })
}
