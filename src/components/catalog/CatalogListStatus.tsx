import { Button } from '@/components/ui/Button'
import { formatNumber } from '@/lib/format'

export type CatalogListStatusProps = {
  count: number
  hasNextPage: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  onRetryMore: () => void
}

// Footer under the grid: loading, inline retry, or the end of the list. Loaded cards stay visible.
export function CatalogListStatus({
  count,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  onRetryMore,
}: CatalogListStatusProps) {
  if (isFetchNextPageError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 py-6 text-center text-sm text-foreground"
      >
        <p>Couldn&apos;t load more products.</p>
        <Button variant="outline" size="sm" onClick={onRetryMore}>
          Try again
        </Button>
      </div>
    )
  }
  if (isFetchingNextPage) {
    return (
      <p
        role="status"
        className="py-6 text-center text-sm text-muted-foreground"
      >
        Loading more products…
      </p>
    )
  }
  if (!hasNextPage) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        {`You've seen all ${formatNumber(count)} products`}
      </p>
    )
  }
  return null
}
