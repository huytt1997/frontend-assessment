import { describe, expect, it } from 'vitest'
import { formatCurrency } from './formatCurrency'

// de-DE output uses U+00A0 before the euro sign; normalize to a plain space.
const normalizeSpaces = (text: string) => text.replace(/[\u00A0\u202F]/g, ' ')

describe('formatCurrency', () => {
  it('formats default and custom currency', () => {
    expect(normalizeSpaces(formatCurrency(1234.5))).toBe('$1,234.50')
    expect(
      normalizeSpaces(
        formatCurrency(1234.5, { currency: 'EUR', locale: 'de-DE' }),
      ),
    ).toBe('1.234,50 €')
  })

  it('returns placeholder for NaN', () => {
    expect(formatCurrency(Number.NaN)).toBe('—')
    expect(formatCurrency(Number.POSITIVE_INFINITY)).toBe('—')
  })
})
