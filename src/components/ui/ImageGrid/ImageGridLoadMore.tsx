import { useEffect, useEffectEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'

export type ImageGridLoadMoreProps = {
  loadingMore: boolean
  onLoadMore?: () => void
}

// Starts loading slightly before the sentinel reaches the viewport.
const SENTINEL_ROOT_MARGIN = '200px'

// The observer is off while a page loads, so a visible sentinel cannot request twice.
// The button is the fallback for keyboard users and for browsers without IntersectionObserver.
export function ImageGridLoadMore({
  loadingMore,
  onLoadMore,
}: ImageGridLoadMoreProps) {
  const { ref, entry } = useIntersectionObserver({
    enabled: !loadingMore,
    rootMargin: SENTINEL_ROOT_MARGIN,
  })
  const requestMore = useEffectEvent(() => {
    onLoadMore?.()
  })

  // A new observer entry means the sentinel changed visibility, so each intersection requests once.
  useEffect(() => {
    if (entry?.isIntersecting) requestMore()
  }, [entry])

  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={ref} aria-hidden="true" className="h-px w-full" />
      <Button
        variant="outline"
        loading={loadingMore}
        onClick={() => {
          onLoadMore?.()
        }}
      >
        Load more
      </Button>
    </div>
  )
}
