import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type CardHeaderProps = ComponentPropsWithRef<'div'>

export function CardHeader({ className, ...rest }: CardHeaderProps) {
  return (
    <div {...rest} className={cn('flex flex-col gap-1.5 p-6', className)} />
  )
}
