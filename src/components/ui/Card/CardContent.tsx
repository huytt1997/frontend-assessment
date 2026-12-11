import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type CardContentProps = ComponentPropsWithRef<'div'>

export function CardContent({ className, ...rest }: CardContentProps) {
  return <div {...rest} className={cn('p-6 pt-0', className)} />
}
