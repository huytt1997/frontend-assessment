import { type ComponentPropsWithRef, createElement } from 'react'
import { cn } from '@/lib/cn'
import {
  type Alignment,
  gapClasses,
  type Gap,
  type LayoutTag,
} from '@/components/ui/Stack'

export type FlexDirection = 'row' | 'column'
export type FlexJustify = 'start' | 'center' | 'end' | 'between'

export type FlexProps = ComponentPropsWithRef<'div'> & {
  direction?: FlexDirection
  align?: Alignment
  justify?: FlexJustify
  wrap?: boolean
  gap?: Gap
  as?: LayoutTag
}

const directionClasses = {
  row: 'flex-row',
  column: 'flex-col',
} as const satisfies Record<FlexDirection, string>

const alignClasses = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
} as const satisfies Record<Alignment, string>

const justifyClasses = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
} as const satisfies Record<FlexJustify, string>

// Flexible row or column layout with typed alignment, wrapping and gap.
export function Flex({
  direction = 'row',
  align,
  justify,
  wrap = false,
  gap = 4,
  as = 'div',
  className,
  ...rest
}: FlexProps) {
  return createElement(as, {
    ...rest,
    className: cn(
      'flex',
      directionClasses[direction],
      align && alignClasses[align],
      justify && justifyClasses[justify],
      wrap && 'flex-wrap',
      gapClasses[gap],
      className,
    ),
  })
}
