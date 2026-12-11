import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type CardTitleProps = ComponentPropsWithRef<'h3'> & {
  as?: 'h2' | 'h3' | 'h4'
}

// Heading level defaults to h3; pass `as` to fit the surrounding outline.
export function CardTitle({ as = 'h3', className, ...rest }: CardTitleProps) {
  const Heading = as
  return (
    <Heading
      {...rest}
      className={cn(
        'text-lg leading-none font-semibold tracking-tight',
        className,
      )}
    />
  )
}
