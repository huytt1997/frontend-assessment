import { describe, expect, it } from 'vitest'
import { toDate } from './toDate'

describe('toDate', () => {
  it('returns a valid Date for each accepted input', () => {
    expect(toDate('2026-03-05T12:00:00Z')?.toISOString()).toBe(
      '2026-03-05T12:00:00.000Z',
    )
    expect(toDate(0)?.toISOString()).toBe('1970-01-01T00:00:00.000Z')
    expect(toDate(new Date(0))?.getTime()).toBe(0)
  })

  it('returns null for invalid input', () => {
    expect(toDate('nope')).toBeNull()
    expect(toDate(Number.NaN)).toBeNull()
    expect(toDate(new Date('nope'))).toBeNull()
  })
})
