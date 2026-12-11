import { describe, expect, it } from 'vitest'
import { moveItem } from './moveItem'

describe('moveItem', () => {
  it('moves items forward and backward', () => {
    expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd'])
    expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c'])
  })

  it('does not mutate the input array', () => {
    const items = ['a', 'b', 'c']
    const result = moveItem(items, 0, 2)

    expect(result).not.toBe(items)
    expect(items).toEqual(['a', 'b', 'c'])
  })

  it('ignores out of range indices and returns an unchanged copy', () => {
    const items = ['a', 'b', 'c']

    const negativeFrom = moveItem(items, -1, 0)
    const pastEndTo = moveItem(items, 0, 3)
    const fromPastEnd = moveItem(items, 3, 0)

    expect(negativeFrom).toEqual(['a', 'b', 'c'])
    expect(pastEndTo).toEqual(['a', 'b', 'c'])
    expect(fromPastEnd).toEqual(['a', 'b', 'c'])
    expect(negativeFrom).not.toBe(items)
  })

  it('returns an equal copy when from and to are the same index', () => {
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b'])
  })

  it('handles empty and single item arrays', () => {
    expect(moveItem([], 0, 0)).toEqual([])
    expect(moveItem(['only'], 0, 0)).toEqual(['only'])
  })
})
