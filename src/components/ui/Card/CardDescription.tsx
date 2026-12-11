import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type CardDescriptionProps = ComponentPropsWithRef<'p'>

export function CardDescription({ className, ...rest }: CardDescriptionProps) {
  return (
    <p {...rest} className={cn('text-sm text-muted-foreground', className)} />
  )
}
