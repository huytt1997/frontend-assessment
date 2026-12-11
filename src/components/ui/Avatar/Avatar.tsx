import { useState } from 'react'
import { User } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Size } from '@/types/ui'
import { getInitials } from './getInitials'

const FALLBACK_LABEL = 'User'

const sizeClasses = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
} as const satisfies Record<Size, string>

export type AvatarProps = {
  name?: string
  src?: string
  size?: Size
  className?: string
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  // Remember the src that failed (not a boolean): a different src gets a fresh
  // attempt, and no effect is needed to reset the state.
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined)

  const label = name?.trim() ? name.trim() : FALLBACK_LABEL
  const showImage = Boolean(src) && src !== failedSrc

  if (showImage) {
    return (
      <img
        src={src}
        alt={label}
        onError={() => setFailedSrc(src)}
        className={cn(
          'rounded-full object-cover',
          sizeClasses[size],
          className,
        )}
      />
    )
  }

  const initials = getInitials(name ?? '')
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground',
        sizeClasses[size],
        className,
      )}
    >
      {initials || <User aria-hidden="true" className="size-1/2" />}
    </span>
  )
}
