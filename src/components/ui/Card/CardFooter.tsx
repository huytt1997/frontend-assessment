import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type CardFooterProps = ComponentPropsWithRef<'div'>

export function CardFooter({ className, ...rest }: CardFooterProps) {
  return (
    <div
      {...rest}
      className={cn('flex items-center gap-2 p-6 pt-0', className)}
    />
  )
}
