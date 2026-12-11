import { useState } from 'react'
import { ImageGrid, type ImageGridItem } from '@/components/ui/ImageGrid'
import { ImagePreview } from '@/components/ui/ImagePreview'

// Showcase only: a deletable example of ImagePreview opened from an ImageGrid. See
// docs/components/image-viewer.md. The images are the placeholder SVGs in public/demo-images.
const SAMPLES = [
  { file: 'sunset', label: 'Sunset' },
  { file: 'hills', label: 'Green hills' },
  { file: 'ocean', label: 'Ocean' },
  { file: 'forest', label: 'Forest' },
  { file: 'city', label: 'City skyline' },
  { file: 'desert', label: 'Desert' },
] as const

const ITEMS: readonly ImageGridItem[] = SAMPLES.map((sample, index) => ({
  id: `photo-${index + 1}`,
  src: `/demo-images/${sample.file}.svg`,
  alt: `${sample.label} ${index + 1}`,
  caption: `Photo ${index + 1}`,
}))

export default function ImagePreviewDemo() {
  const [index, setIndex] = useState<number | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <ImageGrid items={ITEMS} onItemClick={setIndex} />
      <ImagePreview
        images={ITEMS}
        index={index}
        onIndexChange={setIndex}
        onClose={() => {
          setIndex(null)
        }}
      />
    </div>
  )
}
