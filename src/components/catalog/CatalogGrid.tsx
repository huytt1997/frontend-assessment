import { useEffect, useRef } from 'react'
import { useElementWidth } from '@/hooks/useElementWidth'
import { useWindowVirtualRows } from '@/hooks/useWindowVirtualRows'
import type { Product } from '@/types/catalog'
import { CatalogListStatus } from './CatalogListStatus'
import { ProductCard } from './ProductCard'
import {
  CATALOG_GRID_GAP_PX,
  CATALOG_OVERSCAN_ROWS,
  LOAD_AHEAD_ROWS,
  getCatalogLayout,
} from './catalogLayout'

export type CatalogGridProps = {
  products: Product[]
  hasNextPage: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  onLoadMore: () => void
  onRetryMore: () => void
  total: number | undefined
}

// Window-virtualized grid: only the rows near the viewport are mounted. The list keeps its full
// height with padding, so it stays a plain <ul> of <li> cards for assistive technology.
export function CatalogGrid({
  products,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  onLoadMore,
  onRetryMore,
  total,
}: CatalogGridProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const width = useElementWidth(containerRef)
  const layout = getCatalogLayout(width)
  const rowCount = Math.ceil(products.length / layout.columns)
  const rows = useWindowVirtualRows({
    containerRef,
    rowCount,
    rowHeight: layout.rowHeight,
    overscanRows: CATALOG_OVERSCAN_ROWS,
  })
  const nearLoadedEnd = rows.endRow >= rowCount - LOAD_AHEAD_ROWS
  const canLoadMore =
    hasNextPage && !isFetchingNextPage && !isFetchNextPageError

  // While a next-page error is showing, the trigger stays off, so a failing request is not retried in a loop.
  useEffect(() => {
    if (canLoadMore && nearLoadedEnd) onLoadMore()
  }, [canLoadMore, nearLoadedEnd, onLoadMore])

  const firstIndex = rows.startRow * layout.columns
  const visible = products.slice(firstIndex, rows.endRow * layout.columns)
  const mountedHeight =
    (rows.endRow - rows.startRow) * layout.rowHeight - CATALOG_GRID_GAP_PX
  const paddingBottom = Math.max(
    0,
    rows.totalHeight - rows.offsetTop - mountedHeight,
  )

  return (
    <div ref={containerRef}>
      <ul
        aria-label="Products"
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))`,
          gap: CATALOG_GRID_GAP_PX,
          paddingTop: rows.offsetTop,
          paddingBottom,
        }}
      >
        {visible.map((product, offset) => (
          <ProductCard
            key={product.id}
            product={product}
            position={firstIndex + offset + 1}
            setSize={total ?? products.length}
          />
        ))}
      </ul>
      <CatalogListStatus
        count={products.length}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        isFetchNextPageError={isFetchNextPageError}
        onRetryMore={onRetryMore}
      />
    </div>
  )
}
