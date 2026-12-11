import type { ImageAspectRatio } from './types'

// Static map so Tailwind sees each class as a literal. The frame reserves its
// ratio before the image loads, which prevents layout shift.
export const aspectRatioClasses = {
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-3/4',
  auto: 'min-h-24',
} as const satisfies Record<ImageAspectRatio, string>
