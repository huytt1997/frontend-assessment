import { Image } from '@/components/ui/Image'
import type { ImageGridItem } from './types'

export type ImageGridTileProps = {
  item: ImageGridItem
  onClick?: () => void
}

// Clickable tiles are buttons named by alt. Static tiles are figures with an optional caption.
export function ImageGridTile({ item, onClick }: ImageGridTileProps) {
  if (onClick) {
    return (
      <button
        type="button"
        aria-label={item.alt}
        onClick={onClick}
        className="flex w-full flex-col gap-2 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Image src={item.src} alt={item.alt} aspectRatio="square" />
        {item.caption ? (
          <span className="text-sm text-muted-foreground">{item.caption}</span>
        ) : null}
      </button>
    )
  }

  return (
    <figure className="flex flex-col gap-2">
      <Image src={item.src} alt={item.alt} aspectRatio="square" />
      {item.caption ? (
        <figcaption className="text-sm text-muted-foreground">
          {item.caption}
        </figcaption>
      ) : null}
    </figure>
  )
}

// Placeholder tile while the first page loads. Hidden from assistive tech; the grid carries aria-busy.
export function ImageGridSkeletonTile() {
  return (
    <div
      aria-hidden="true"
      data-testid="image-grid-skeleton"
      className="aspect-square w-full rounded-md bg-muted motion-safe:animate-pulse"
    />
  )
}
