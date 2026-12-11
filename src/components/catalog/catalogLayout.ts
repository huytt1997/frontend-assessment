// Runtime layout values for the catalog grid. They are passed to inline styles and the
// virtualizer, so they are named here instead of being written as raw px in components.
export const CATALOG_GRID_GAP_PX = 16
// Two caption lines (name, then id) at the Archivo sizes in the design brief, plus padding.
export const CATALOG_CAPTION_HEIGHT_PX = 64
// Extra rows mounted above and below the viewport, so fast scrolling does not show gaps.
export const CATALOG_OVERSCAN_ROWS = 2
// Load the next page when the rendered range is this many rows from the loaded end.
export const LOAD_AHEAD_ROWS = 3

export type CatalogColumns = 2 | 3 | 4 | 6

export type CatalogLayout = {
  columns: CatalogColumns
  cardWidth: number
  rowHeight: number
}

// Minimum container width (px) for each column count; below the first entry, 2 columns.
// Six columns start at 1200 px, the content width of the 1440 px PC layout (Container xl minus its gutters),
// so a 1440x900 screen shows at least 10 whole cards (AC-02).
const COLUMN_BREAKPOINTS: ReadonlyArray<{
  minWidth: number
  columns: CatalogColumns
}> = [
  { minWidth: 1200, columns: 6 },
  { minWidth: 1024, columns: 4 },
  { minWidth: 640, columns: 3 },
]
const MIN_COLUMNS: CatalogColumns = 2

export function getCatalogLayout(containerWidth: number): CatalogLayout {
  const columns =
    COLUMN_BREAKPOINTS.find(
      (breakpoint) => containerWidth >= breakpoint.minWidth,
    )?.columns ?? MIN_COLUMNS
  const gapsWidth = CATALOG_GRID_GAP_PX * (columns - 1)
  const cardWidth = Math.max(0, (containerWidth - gapsWidth) / columns)
  return {
    columns,
    cardWidth,
    rowHeight: cardWidth + CATALOG_CAPTION_HEIGHT_PX + CATALOG_GRID_GAP_PX,
  }
}
