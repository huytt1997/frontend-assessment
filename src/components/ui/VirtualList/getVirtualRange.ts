export type VirtualRangeInput = {
  scrollTop: number
  viewportHeight: number
  itemHeight: number
  itemCount: number
  overscan: number
}

// `end` is exclusive. `offsetTop` is the pixel offset of the first mounted row
// inside the spacer; `totalHeight` sizes the spacer for the full list.
export type VirtualRange = {
  start: number
  end: number
  offsetTop: number
  totalHeight: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

// Pure windowing math for fixed-height rows. Negative scroll is treated as 0,
// and the window is clamped to [0, itemCount] so an empty or shrunken list
// never yields an out-of-range index.
export function getVirtualRange({
  scrollTop,
  viewportHeight,
  itemHeight,
  itemCount,
  overscan,
}: VirtualRangeInput): VirtualRange {
  const top = Math.max(0, scrollTop)
  const start = clamp(Math.floor(top / itemHeight) - overscan, 0, itemCount)
  const visibleEnd = Math.ceil((top + viewportHeight) / itemHeight) + overscan
  const end = clamp(visibleEnd, start, itemCount)

  return {
    start,
    end,
    offsetTop: start * itemHeight,
    totalHeight: itemCount * itemHeight,
  }
}
