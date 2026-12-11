import type { ReactNode } from 'react'
import { EmptyState } from '@/components/ui/EmptyState'
import { Grid, type ResponsiveCols } from '@/components/ui/Grid'
import { ImageGridLoadMore } from './ImageGridLoadMore'
import { ImageGridSkeletonTile, ImageGridTile } from './ImageGridTile'
import type { ImageGridItem } from './types'

export type ImageGridProps = {
  items: readonly ImageGridItem[]
  loading?: boolean
  // When set, each tile is a button that reports its index.
  onItemClick?: (index: number) => void
  hasMore?: boolean
  // While true, no further page is requested. Set it from the page request's pending state.
  loadingMore?: boolean
  // Called when the sentinel scrolls into view or the button is pressed. If a page fails and
  // hasMore stays true, the sentinel is re-observed and may request again: stop with hasMore=false.
  onLoadMore?: () => void
}

const TILE_COLS: ResponsiveCols = { base: 2, md: 3, lg: 4 }
const SKELETON_TILE_COUNT = 6
const EMPTY_TITLE = 'No images'

// Responsive grid of images with loading, empty and optional load-more states.
export function ImageGrid({
  items,
  loading = false,
  onItemClick,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
}: ImageGridProps) {
  let body: ReactNode
  if (loading) {
    body = (
      <Grid as="ul" cols={TILE_COLS} gap={3} aria-busy="true">
        {Array.from({ length: SKELETON_TILE_COUNT }, (_, index) => (
          <li key={index}>
            <ImageGridSkeletonTile />
          </li>
        ))}
      </Grid>
    )
  } else if (items.length === 0) {
    body = <EmptyState title={EMPTY_TITLE} />
  } else {
    body = (
      <Grid as="ul" cols={TILE_COLS} gap={3}>
        {items.map((item, index) => (
          <li key={item.id}>
            <ImageGridTile
              item={item}
              onClick={onItemClick ? () => onItemClick(index) : undefined}
            />
          </li>
        ))}
      </Grid>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {body}
      {hasMore && !loading ? (
        <ImageGridLoadMore loadingMore={loadingMore} onLoadMore={onLoadMore} />
      ) : null}
    </div>
  )
}
