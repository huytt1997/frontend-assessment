import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'
import type { Tone } from '@/types/ui'
import { badgeSizeClasses, badgeToneClasses } from './badgeStyles'

export type BadgeProps = ComponentPropsWithRef<'span'> & {
  tone?: Tone
  size?: 'sm' | 'md'
}

export function Badge({
  tone = 'neutral',
  size = 'md',
  className,
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium whitespace-nowrap',
        badgeToneClasses[tone],
        badgeSizeClasses[size],
        className,
      )}
    />
  )
}
