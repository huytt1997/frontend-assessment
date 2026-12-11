import { describe, expect, it } from 'vitest'
import { formatDateTime } from './formatDateTime'

// Intl may use U+202F or U+00A0 before the AM/PM marker; normalize to plain spaces.
const normalizeSpaces = (text: string) => text.replace(/[\u00A0\u202F]/g, ' ')
const OPTIONS = { locale: 'en-US', timeZone: 'UTC' }

describe('formatDateTime', () => {
  it('formats date and time in the given zone', () => {
    const result = formatDateTime('2026-03-05T12:00:00Z', OPTIONS)
    expect(normalizeSpaces(result)).toBe('Mar 5, 2026, 12:00 PM')
  })

  it('returns placeholder for invalid input', () => {
    expect(formatDateTime('nope', OPTIONS)).toBe('—')
    expect(formatDateTime(Number.NaN, OPTIONS)).toBe('—')
  })
})
