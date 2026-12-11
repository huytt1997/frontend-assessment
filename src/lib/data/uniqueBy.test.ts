import { describe, expect, it } from 'vitest'
import { uniqueBy } from './uniqueBy'

type Row = { id: number; label: string }

describe('uniqueBy', () => {
  it('keeps first occurrence', () => {
    const rows: Row[] = [
      { id: 1, label: 'first' },
      { id: 2, label: 'other' },
      { id: 1, label: 'second' },
    ]
    expect(uniqueBy(rows, (row) => row.id)).toEqual([
      { id: 1, label: 'first' },
      { id: 2, label: 'other' },
    ])
  })

  it('handles empty input', () => {
    expect(uniqueBy([] as Row[], (row) => row.id)).toEqual([])
  })
})
