// TanStack Query keys for one product. Frames are keyed by product id, so each product has
// its own cache entry.
export const productKeys = {
  frames: (productId: string) => ['product', productId, 'frames'] as const,
}
