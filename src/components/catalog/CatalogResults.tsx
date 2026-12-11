import { ErrorState } from '@/components/ui/ErrorState'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import type { ProductCatalog } from '@/api/catalog/useProductCatalog'
import { CatalogGrid } from './CatalogGrid'
import { catalogErrorMessage } from './catalogErrorMessage'

export type CatalogResultsProps = {
  catalog: ProductCatalog
  query: string
  onClearSearch: () => void
}

const SKELETON_TILES = 12

// Every state of the first page: loading, failure, no match, and the grid itself.
export function CatalogResults({
  catalog,
  query,
  onClearSearch,
}: CatalogResultsProps) {
  if (catalog.status === 'pending') return <CatalogSkeleton />
  if (catalog.status === 'error' && catalog.products.length === 0) {
    return (
      <ErrorState
        title="Couldn't load products"
        message={catalogErrorMessage(catalog.error)}
        onRetry={catalog.refetch}
        retryLabel="Try again"
      />
    )
  }
  if (catalog.products.length === 0) {
    if (query === '') return <EmptyState title="No products yet" />
    return (
      <EmptyState
        title={`No products match “${query}”`}
        action={
          <Button variant="outline" onClick={onClearSearch}>
            Clear search
          </Button>
        }
      />
    )
  }
  return (
    <CatalogGrid
      products={catalog.products}
      hasNextPage={catalog.hasNextPage}
      isFetchingNextPage={catalog.isFetchingNextPage}
      isFetchNextPageError={catalog.isFetchNextPageError}
      onLoadMore={catalog.fetchNextPage}
      onRetryMore={catalog.fetchNextPage}
      total={catalog.total}
    />
  )
}

// Placeholder tiles in the same grid as the loaded catalog, announced as one loading status.
function CatalogSkeleton() {
  return (
    <div
      role="status"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
    >
      <span className="sr-only">Loading products…</span>
      {Array.from({ length: SKELETON_TILES }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex flex-col gap-2">
          <div className="aspect-square rounded-sm bg-muted motion-safe:animate-pulse" />
          <div className="h-10 border-b border-border" />
        </div>
      ))}
    </div>
  )
}
