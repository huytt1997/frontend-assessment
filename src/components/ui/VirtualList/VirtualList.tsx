import { useState, type ReactNode, type UIEvent } from 'react'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn } from '@/lib/cn'
import { getVirtualRange } from '@/lib/getVirtualRange'

// Rows rendered above and below the viewport so fast scrolling rarely shows a gap.
const DEFAULT_OVERSCAN = 5
const EMPTY_TITLE = 'No items'

export type VirtualListProps<T> = {
  items: readonly T[]
  // Fixed row height in px. Variable-height rows are out of scope.
  itemHeight: number
  // Viewport height in px; the scroll container is this tall.
  height: number
  renderItem: (item: T, index: number) => ReactNode
  // Stable key per item. Required so row state never bleeds across index shifts.
  getKey: (item: T, index: number) => string
  overscan?: number
  label: string
  emptyState?: ReactNode
  className?: string
}

// Renders only the rows inside the viewport (plus overscan). Rows are positioned
// with translateY inside a spacer sized to the full list, so the scrollbar
// reflects the whole list. aria-setsize/aria-posinset tell assistive tech the
// real list size, since most rows are not in the DOM.
export function VirtualList<T>({
  items,
  itemHeight,
  height,
  renderItem,
  getKey,
  overscan = DEFAULT_OVERSCAN,
  label,
  emptyState,
  className,
}: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0)

  if (items.length === 0) {
    return emptyState ?? <EmptyState title={EMPTY_TITLE} />
  }

  const range = getVirtualRange({
    scrollTop,
    viewportHeight: height,
    itemHeight,
    itemCount: items.length,
    overscan,
  })

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop)
  }

  const visibleItems = items.slice(range.start, range.end)

  return (
    <div
      role="list"
      aria-label={label}
      // A scrollable list must be reachable by keyboard (WCAG 2.1.1), so it
      // takes focus. This is the reviewed exception to no-noninteractive-tabindex,
      // the same one DataTable records.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      onScroll={handleScroll}
      style={{ height }}
      className={cn(
        'relative overflow-auto rounded-md border border-border',
        className,
      )}
    >
      <div style={{ height: range.totalHeight, position: 'relative' }}>
        {visibleItems.map((item, offset) => {
          const index = range.start + offset
          return (
            <div
              key={getKey(item, index)}
              role="listitem"
              aria-setsize={items.length}
              aria-posinset={index + 1}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: itemHeight,
                transform: `translateY(${index * itemHeight}px)`,
              }}
            >
              {renderItem(item, index)}
            </div>
          )
        })}
      </div>
    </div>
  )
}
