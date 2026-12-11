import { type ComponentPropsWithRef, createElement } from 'react'
import { cn } from '@/lib/cn'
import { gapClasses } from './gapClasses'
import type { Alignment, Gap, LayoutTag } from './types'

export type StackProps = ComponentPropsWithRef<'div'> & {
  gap?: Gap
  align?: Alignment
  as?: LayoutTag
}

const alignClasses = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
} as const satisfies Record<Alignment, string>

// Vertical layout: children are placed in a column separated by `gap`.
// createElement takes the string tag directly: a JSX `as` union of div and
// list tags does not type-check against one ref type.
export function Stack({
  gap = 4,
  align,
  as = 'div',
  className,
  ...rest
}: StackProps) {
  return createElement(as, {
    ...rest,
    className: cn(
      'flex flex-col',
      gapClasses[gap],
      align && alignClasses[align],
      className,
    ),
  })
}
