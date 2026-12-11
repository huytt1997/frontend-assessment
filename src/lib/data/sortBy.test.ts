import { describe, expect, it } from 'vitest'
import { sortBy } from './sortBy'

type Row = { id: string; value?: string | number | Date | null }

const ids = (rows: Row[]) => rows.map((row) => row.id)

describe('sortBy', () => {
  it('does not mutate input', () => {
    const rows: Row[] = [
      { id: 'b', value: 2 },
      { id: 'a', value: 1 },
    ]
    const snapshot = [...rows]
    sortBy(rows, (row) => row.value)
    expect(rows).toEqual(snapshot)
    expect(rows[0]).toBe(snapshot[0])
  })

  it('is stable', () => {
    const rows: Row[] = [
      { id: 'a', value: 1 },
      { id: 'b', value: 0 },
      { id: 'c', value: 1 },
    ]
    expect(ids(sortBy(rows, (row) => row.value))).toEqual(['b', 'a', 'c'])
    expect(ids(sortBy(rows, (row) => row.value, 'desc'))).toEqual([
      'a',
      'c',
      'b',
    ])
  })

  it('sorts desc', () => {
    const rows: Row[] = [
      { id: 'x', value: 2 },
      { id: 'y', value: 3 },
      { id: 'z', value: 1 },
    ]
    expect(ids(sortBy(rows, (row) => row.value, 'desc'))).toEqual([
      'y',
      'x',
      'z',
    ])
  })

  it('sorts dates by time', () => {
    const rows: Row[] = [
      { id: 'late', value: new Date('2026-03-05T00:00:00Z') },
      { id: 'early', value: new Date('2026-01-01T00:00:00Z') },
    ]
    expect(ids(sortBy(rows, (row) => row.value))).toEqual(['early', 'late'])
  })

  it('puts nullish last', () => {
    const rows: Row[] = [
      { id: 'none', value: null },
      { id: 'two', value: 2 },
      { id: 'missing' },
      { id: 'one', value: 1 },
    ]
    expect(ids(sortBy(rows, (row) => row.value))).toEqual([
      'one',
      'two',
      'none',
      'missing',
    ])
    expect(ids(sortBy(rows, (row) => row.value, 'desc'))).toEqual([
      'two',
      'one',
      'none',
      'missing',
    ])
  })

  it('compares strings numerically', () => {
    const rows: Row[] = [
      { id: 'item10', value: 'item10' },
      { id: 'item2', value: 'item2' },
      { id: 'item1', value: 'item1' },
    ]
    expect(ids(sortBy(rows, (row) => row.value))).toEqual([
      'item1',
      'item2',
      'item10',
    ])
  })
})
