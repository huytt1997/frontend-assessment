export type GridCols = 1 | 2 | 3 | 4 | 5 | 6

// Breakpoint-keyed columns. A missing `base` means one column.
export type ResponsiveCols = {
  base?: GridCols
  sm?: GridCols
  md?: GridCols
  lg?: GridCols
}

export type GridTag = 'div' | 'section' | 'ul' | 'ol'
