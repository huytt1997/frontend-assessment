import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type SkeletonShape = 'rect' | 'circle' | 'text'

export type SkeletonProps = ComponentPropsWithRef<'div'> & {
  shape?: SkeletonShape
}

// Static map keyed by shape (never interpolated). Pulse is disabled for users
// who prefer reduced motion.
const shapeClasses = {
  rect: 'h-24 w-full rounded-md',
  circle: 'size-10 rounded-full',
  text: 'h-4 w-full rounded-sm',
} as const satisfies Record<SkeletonShape, string>

// Placeholder for loading content. It carries no text, so it is hidden from
// assistive tech; the loading state is announced by a sibling Spinner or label.
export function Skeleton({
  shape = 'rect',
  className,
  ...rest
}: SkeletonProps) {
  return (
    <div
      {...rest}
      aria-hidden="true"
      className={cn(
        'bg-muted motion-safe:animate-pulse',
        shapeClasses[shape],
        className,
      )}
    />
  )
}
