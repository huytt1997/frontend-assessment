import { useEffect, useState } from 'react'
import { ImageGrid, type ImageGridItem } from '@/components/ui/ImageGrid'

// Showcase only: a deletable example of ImageGrid with paged load-more. See docs/components/media.md.
// The pages are generated locally; the delay stands in for a network request.
const SAMPLES = [
  { file: 'sunset', label: 'Sunset' },
  { file: 'hills', label: 'Green hills' },
  { file: 'ocean', label: 'Ocean' },
  { file: 'forest', label: 'Forest' },
  { file: 'city', label: 'City skyline' },
  { file: 'desert', label: 'Desert' },
] as const
const TOTAL_ITEMS = 18
const PAGE_SIZE = 6
const DEMO_LOAD_DELAY_MS = 600

const ALL_ITEMS: readonly ImageGridItem[] = Array.from(
  { length: TOTAL_ITEMS },
  (_, index) => {
    const sample = SAMPLES[index % SAMPLES.length]
    return {
      id: `photo-${index + 1}`,
      src: `/demo-images/${sample.file}.svg`,
      alt: `${sample.label} ${index + 1}`,
      caption: `Photo ${index + 1}`,
    }
  },
)

export default function ImageGridDemo() {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [loadingMore, setLoadingMore] = useState(false)
  const [selected, setSelected] = useState<ImageGridItem | null>(null)
  const hasMore = visibleCount < ALL_ITEMS.length

  useEffect(() => {
    if (!loadingMore) return
    const timer = window.setTimeout(() => {
      setVisibleCount((count) => Math.min(count + PAGE_SIZE, ALL_ITEMS.length))
      setLoadingMore(false)
    }, DEMO_LOAD_DELAY_MS)
    return () => {
      window.clearTimeout(timer)
    }
  }, [loadingMore])

  return (
    <div className="flex flex-col gap-4">
      <ImageGrid
        items={ALL_ITEMS.slice(0, visibleCount)}
        onItemClick={(index) => setSelected(ALL_ITEMS[index] ?? null)}
        hasMore={hasMore}
        loadingMore={loadingMore}
        onLoadMore={() => setLoadingMore(true)}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {selected
          ? `Selected: ${selected.alt}`
          : 'Select a photo to see its name here.'}
      </p>
    </div>
  )
}
