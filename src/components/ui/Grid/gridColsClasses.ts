import type { GridCols, ResponsiveCols } from './types'

// Static maps per breakpoint: Tailwind only sees literal class strings.
const baseCols = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
} as const satisfies Record<GridCols, string>

const smCols = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
  5: 'sm:grid-cols-5',
  6: 'sm:grid-cols-6',
} as const satisfies Record<GridCols, string>

const mdCols = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
  5: 'md:grid-cols-5',
  6: 'md:grid-cols-6',
} as const satisfies Record<GridCols, string>

const lgCols = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
  6: 'lg:grid-cols-6',
} as const satisfies Record<GridCols, string>

const DEFAULT_COLS: GridCols = 1

const responsiveColsByKey = { sm: smCols, md: mdCols, lg: lgCols } as const

// Returns the class list for `cols`. A number applies at every width; an object
// applies per breakpoint, and an omitted `base` falls back to one column.
export function gridColsClasses(cols: GridCols | ResponsiveCols): string[] {
  if (typeof cols === 'number') return [baseCols[cols]]

  const classes: string[] = [baseCols[cols.base ?? DEFAULT_COLS]]
  for (const key of ['sm', 'md', 'lg'] as const) {
    const value = cols[key]
    if (value !== undefined) classes.push(responsiveColsByKey[key][value])
  }
  return classes
}
