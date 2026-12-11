import { describe, expect, it } from 'vitest'
import {
  CATALOG_CAPTION_HEIGHT_PX,
  CATALOG_GRID_GAP_PX,
  getCatalogLayout,
} from './catalogLayout'

describe('getCatalogLayout', () => {
  it.each([
    [0, 2],
    [639, 2],
    [640, 3],
    [1023, 3],
    [1024, 4],
    [1199, 4],
    [1200, 6],
  ])('%i px wide uses %i columns', (width, columns) => {
    expect(getCatalogLayout(width).columns).toBe(columns)
  })

  it('sizes square cards from the gap-separated width', () => {
    // 1200 px with 6 columns: (1200 - 5 gaps) / 6 = 190 px per card.
    const layout = getCatalogLayout(1200)

    expect(layout.cardWidth).toBe((1200 - CATALOG_GRID_GAP_PX * 5) / 6)
    expect(layout.rowHeight).toBe(
      layout.cardWidth + CATALOG_CAPTION_HEIGHT_PX + CATALOG_GRID_GAP_PX,
    )
  })

  it('gives zero-width cards and a caption-only row height at width 0', () => {
    const layout = getCatalogLayout(0)

    expect(layout.cardWidth).toBe(0)
    expect(layout.rowHeight).toBe(
      CATALOG_CAPTION_HEIGHT_PX + CATALOG_GRID_GAP_PX,
    )
  })
})
