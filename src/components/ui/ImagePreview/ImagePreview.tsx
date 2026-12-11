import { useState } from 'react'
import { Image } from '@/components/ui/Image'
import { Modal } from '@/components/ui/Modal'
import { useOnKeyPress } from '@/hooks/useOnKeyPress'
import { ImagePreviewControls } from './ImagePreviewControls'
import { zoomClasses } from './imagePreviewStyles'
import type { PreviewImage } from './types'

const ARROW_LEFT = 'ArrowLeft'
const ARROW_RIGHT = 'ArrowRight'

export type ImagePreviewProps = {
  images: readonly PreviewImage[]
  // null closes the preview. An index outside images also renders nothing.
  index: number | null
  onIndexChange: (index: number) => void
  onClose: () => void
}

// Lightbox over a set of images. Built on Modal, so focus is trapped and returned to the
// opener, and Escape closes it. Navigation never wraps: Previous and Next disable at the ends.
export function ImagePreview({
  images,
  index,
  onIndexChange,
  onClose,
}: ImagePreviewProps) {
  const [zoomed, setZoomed] = useState(false)
  const current = index === null ? undefined : images[index]
  const isOpen = current !== undefined
  const previousIndex = index !== null && index > 0 ? index - 1 : null
  const nextIndex =
    index !== null && index < images.length - 1 ? index + 1 : null

  // Changing the image always starts at fit size again.
  const goTo = (target: number) => {
    setZoomed(false)
    onIndexChange(target)
  }

  useOnKeyPress(
    ARROW_LEFT,
    () => {
      if (previousIndex !== null) goTo(previousIndex)
    },
    { enabled: isOpen && previousIndex !== null },
  )
  useOnKeyPress(
    ARROW_RIGHT,
    () => {
      if (nextIndex !== null) goTo(nextIndex)
    },
    { enabled: isOpen && nextIndex !== null },
  )

  return (
    <Modal open={isOpen} onClose={onClose} title={current?.alt ?? ''} size="lg">
      {current && index !== null ? (
        <div className="flex flex-col gap-4">
          <div className="max-h-dvh overflow-auto">
            <Image
              src={current.src}
              alt={current.alt}
              aspectRatio="auto"
              className={zoomed ? zoomClasses.zoomed : zoomClasses.fit}
            />
          </div>
          {current.caption ? (
            <p className="text-sm text-muted-foreground">{current.caption}</p>
          ) : null}
          <ImagePreviewControls
            position={index + 1}
            count={images.length}
            canPrevious={previousIndex !== null}
            canNext={nextIndex !== null}
            zoomed={zoomed}
            onPrevious={() => {
              if (previousIndex !== null) goTo(previousIndex)
            }}
            onNext={() => {
              if (nextIndex !== null) goTo(nextIndex)
            }}
            onToggleZoom={() => {
              setZoomed((value) => !value)
            }}
          />
        </div>
      ) : null}
    </Modal>
  )
}
