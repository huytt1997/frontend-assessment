import { type ComponentPropsWithoutRef, type ReactNode, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '@/lib/cn'
import { aspectRatioClasses } from './imageStyles'
import type { ImageAspectRatio } from './types'

export type ImageProps = Omit<
  ComponentPropsWithoutRef<'img'>,
  'src' | 'alt' | 'onLoad' | 'onError'
> & {
  src: string
  // Required. Pass '' for a decorative image; the fallback is then hidden from assistive tech.
  alt: string
  aspectRatio?: ImageAspectRatio
  fallback?: ReactNode
  onLoad?: ComponentPropsWithoutRef<'img'>['onLoad']
  onError?: ComponentPropsWithoutRef<'img'>['onError']
}

type LoadOutcome = { src: string; status: 'loaded' | 'error' }

const DEFAULT_ASPECT_RATIO: ImageAspectRatio = 'video'

// Lazy-loaded image with a loading overlay and a fallback on error. The outcome
// is stored with its src, so a new src starts loading without an effect.
export function Image({
  src,
  alt,
  aspectRatio = DEFAULT_ASPECT_RATIO,
  fallback,
  className,
  onLoad,
  onError,
  ...rest
}: ImageProps) {
  const [outcome, setOutcome] = useState<LoadOutcome | null>(null)
  const status =
    outcome !== null && outcome.src === src ? outcome.status : 'loading'

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md bg-muted',
        aspectRatioClasses[aspectRatio],
        className,
      )}
    >
      {status === 'error' ? (
        (fallback ?? <DefaultFallback alt={alt} />)
      ) : (
        <>
          <img
            {...rest}
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={(event) => {
              onLoad?.(event)
              setOutcome({ src, status: 'loaded' })
            }}
            onError={(event) => {
              onError?.(event)
              setOutcome({ src, status: 'error' })
            }}
            className={cn(
              'size-full object-cover',
              status === 'loading' && 'opacity-0',
            )}
          />
          {status === 'loading' ? (
            <div
              aria-hidden="true"
              data-testid="image-skeleton"
              className="absolute inset-0 bg-muted motion-safe:animate-pulse"
            />
          ) : null}
        </>
      )}
    </div>
  )
}

type DefaultFallbackProps = { alt: string }

// Labelled by alt. With empty alt the image is decorative, so the fallback is hidden.
function DefaultFallback({ alt }: DefaultFallbackProps) {
  const isDecorative = alt === ''
  return (
    <div
      role={isDecorative ? undefined : 'img'}
      aria-label={isDecorative ? undefined : alt}
      aria-hidden={isDecorative ? 'true' : undefined}
      className="flex size-full min-h-24 flex-col items-center justify-center gap-2 text-sm text-muted-foreground"
    >
      <ImageOff aria-hidden="true" className="size-6" />
      <span>Image unavailable</span>
    </div>
  )
}
