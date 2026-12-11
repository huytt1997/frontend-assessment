export type PaginationRangeItem = number | 'ellipsis'

// Slots besides the sibling window: first page, last page, current page, and two
// ellipses. A window of 2 * siblingCount + 5 slots fits the whole range with no ellipsis.
const FIXED_SLOT_COUNT = 5
// The first or last page is always shown, so it is never hidden behind an ellipsis.
const ELLIPSIS_CLEARANCE = 2

export function clampPage(page: number, pageCount: number): number {
  return Math.min(Math.max(page, 1), pageCount)
}

function pageNumbers(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}

// Page numbers to show, with 'ellipsis' markers where pages are hidden. The first and
// last page are always included. An out-of-range page is clamped into [1, pageCount].
export function getPaginationRange(
  page: number,
  pageCount: number,
  siblingCount = 1,
): PaginationRangeItem[] {
  if (pageCount <= 0) return []

  const current = clampPage(page, pageCount)
  if (pageCount <= siblingCount * 2 + FIXED_SLOT_COUNT) {
    return pageNumbers(1, pageCount)
  }

  // Width of the block shown at one end when the other end is elided. It holds
  // the edge page, the ellipsis slot and the current window, so it is the same
  // on both sides.
  const edgeWidth = 3 + siblingCount * 2
  const leftSibling = Math.max(current - siblingCount, 1)
  const rightSibling = Math.min(current + siblingCount, pageCount)
  const showLeftEllipsis = leftSibling > ELLIPSIS_CLEARANCE
  const showRightEllipsis = rightSibling < pageCount - 1

  if (!showLeftEllipsis && showRightEllipsis) {
    return [...pageNumbers(1, edgeWidth), 'ellipsis', pageCount]
  }
  if (showLeftEllipsis && !showRightEllipsis) {
    return [1, 'ellipsis', ...pageNumbers(pageCount - edgeWidth + 1, pageCount)]
  }
  return [
    1,
    'ellipsis',
    ...pageNumbers(leftSibling, rightSibling),
    'ellipsis',
    pageCount,
  ]
}
