import { describe, expect, it } from 'vitest'
import { getPaginationRange } from './getPaginationRange'

describe('getPaginationRange', () => {
  it('small ranges', () => {
    expect(getPaginationRange(1, 1)).toEqual([1])
    expect(getPaginationRange(1, 5)).toEqual([1, 2, 3, 4, 5])
    expect(getPaginationRange(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('ellipsis on one side near the start', () => {
    expect(getPaginationRange(1, 10)).toEqual([1, 2, 3, 4, 5, 'ellipsis', 10])
  })

  it('ellipsis on both sides', () => {
    expect(getPaginationRange(5, 10)).toEqual([
      1,
      'ellipsis',
      4,
      5,
      6,
      'ellipsis',
      10,
    ])
  })

  it('ellipsis on one side near the end', () => {
    expect(getPaginationRange(10, 10)).toEqual([1, 'ellipsis', 6, 7, 8, 9, 10])
  })

  it('edges: first and last page are always included', () => {
    for (const page of [1, 2, 50, 99, 100]) {
      const range = getPaginationRange(page, 100)
      expect(range[0]).toBe(1)
      expect(range[range.length - 1]).toBe(100)
      expect(range).toContain(page)
    }
  })

  it('widens the sibling window with siblingCount', () => {
    expect(getPaginationRange(5, 10, 2)).toEqual([
      1,
      'ellipsis',
      3,
      4,
      5,
      6,
      7,
      'ellipsis',
      10,
    ])
  })

  it('clamps out-of-range page', () => {
    expect(getPaginationRange(0, 10)).toEqual(getPaginationRange(1, 10))
    expect(getPaginationRange(42, 10)).toEqual(getPaginationRange(10, 10))
    expect(getPaginationRange(-3, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('empty for zero pages', () => {
    expect(getPaginationRange(1, 0)).toEqual([])
    expect(getPaginationRange(1, -2)).toEqual([])
  })
})
