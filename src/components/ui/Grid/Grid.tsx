import { type ComponentPropsWithRef, createElement } from 'react'
import { cn } from '@/lib/cn'
import { gapClasses, type Gap } from '@/components/ui/Stack'
import { gridColsClasses } from './gridColsClasses'
import type { GridCols, GridTag, ResponsiveCols } from './types'

export type GridProps = ComponentPropsWithRef<'div'> & {
  cols?: GridCols | ResponsiveCols
  gap?: Gap
  as?: GridTag
}

const DEFAULT_GRID_COLS: GridCols = 1

// CSS grid whose column count is a static map, optionally per breakpoint.
export function Grid({
  cols = DEFAULT_GRID_COLS,
  gap = 4,
  as = 'div',
  className,
  ...rest
}: GridProps) {
  return createElement(as, {
    ...rest,
    className: cn('grid', gridColsClasses(cols), gapClasses[gap], className),
  })
}
