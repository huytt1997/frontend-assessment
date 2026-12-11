import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type CardProps = ComponentPropsWithRef<'div'> & {
  as?: 'div' | 'section' | 'article'
}

// `as` changes the element only, so a card can be a landmark-free container,
// a section or a standalone article without losing its styling.
export function Card({ as = 'div', className, ...rest }: CardProps) {
  const Tag = as
  return (
    <Tag
      {...rest}
      className={cn(
        'flex flex-col rounded-lg border border-border bg-background text-foreground shadow-sm',
        className,
      )}
    />
  )
}
