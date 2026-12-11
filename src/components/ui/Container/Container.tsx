import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/cn'

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export type ContainerProps = ComponentPropsWithRef<'div'> & {
  size?: ContainerSize
  as?: 'div' | 'section' | 'main'
}

// Static map: each size is a literal max-width utility (Tailwind's container
// scale). `full` removes the cap.
const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-3xl',
  lg: 'max-w-5xl',
  xl: 'max-w-7xl',
  full: 'max-w-none',
} as const satisfies Record<ContainerSize, string>

// Centers content and keeps a responsive horizontal gutter.
export function Container({
  size = 'xl',
  as = 'div',
  className,
  ...rest
}: ContainerProps) {
  const Tag = as
  return (
    <Tag
      {...rest}
      className={cn(
        'mx-auto w-full px-4 sm:px-6 lg:px-8',
        sizeClasses[size],
        className,
      )}
    />
  )
}
