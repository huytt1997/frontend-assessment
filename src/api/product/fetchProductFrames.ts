import { apiClient } from '@/api/client'
import { resolveAssetUrl } from '@/api/assetUrl'
import { framesResponseSchema, type ProductFrame } from '@/types/product'

// Frames sorted by index, with absolute image URLs. An unknown id is an `http` ApiError with
// status 404; the detail page turns that into "Product not found".
export async function fetchProductFrames(
  productId: string,
  signal?: AbortSignal,
): Promise<ProductFrame[]> {
  const response = await apiClient.get(
    `/api/products/${encodeURIComponent(productId)}/frames`,
    framesResponseSchema,
    { signal },
  )
  return response.frames
    .map((frame) => ({
      index: frame.index,
      angle: frame.angle,
      url: resolveAssetUrl(frame.url),
    }))
    .sort((a, b) => a.index - b.index)
}
