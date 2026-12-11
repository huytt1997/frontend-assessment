import { apiClient } from '@/api/client'
import { resolveAssetUrl } from '@/api/assetUrl'
import {
  assetPageSchema,
  type AssetPage,
  type Product,
  type ProductPage,
} from '@/types/catalog'

export const CATALOG_PAGE_SIZE = 48
const ASSETS_PATH = '/api/assets'

export type FetchProductPageArgs = {
  query: string
  cursor: string | null
  signal?: AbortSignal
}

// `q` and `cursor` are omitted when empty, so the first unfiltered page has a clean URL.
export async function fetchProductPage({
  query,
  cursor,
  signal,
}: FetchProductPageArgs): Promise<ProductPage> {
  const page = await apiClient.get(ASSETS_PATH, assetPageSchema, {
    query: {
      limit: CATALOG_PAGE_SIZE,
      q: query === '' ? undefined : query,
      cursor: cursor ?? undefined,
    },
    signal,
  })
  return {
    items: page.items.map(toProduct),
    nextCursor: page.next_cursor,
    total: page.total,
  }
}

function toProduct(asset: AssetPage['items'][number]): Product {
  return {
    id: asset.id,
    name: asset.name,
    project: asset.project,
    status: asset.status,
    createdAt: asset.created_at,
    imageUrl: resolveAssetUrl(asset.url),
  }
}
