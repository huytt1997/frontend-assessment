import { describe, expect, it } from 'vitest'
import { formatDate } from './formatDate'

const ISO = '2026-03-05T12:00:00Z'
const OPTIONS = { locale: 'en-US', timeZone: 'UTC' }

describe('formatDate', () => {
  it('formats Date, string and number inputs', () => {
    expect(formatDate(new Date(ISO), OPTIONS)).toBe('Mar 5, 2026')
    expect(formatDate(ISO, OPTIONS)).toBe('Mar 5, 2026')
    expect(formatDate(Date.parse(ISO), OPTIONS)).toBe('Mar 5, 2026')
  })

  it('returns placeholder for invalid input', () => {
    expect(formatDate('nope', OPTIONS)).toBe('—')
    expect(formatDate(Number.NaN, OPTIONS)).toBe('—')
    expect(formatDate(new Date('nope'), OPTIONS)).toBe('—')
  })
})
