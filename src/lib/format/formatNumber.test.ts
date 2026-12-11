import { describe, expect, it } from 'vitest'
import { formatNumber } from './formatNumber'

describe('formatNumber', () => {
  it('groups thousands with the default locale', () => {
    expect(formatNumber(10000)).toBe('10,000')
    expect(formatNumber(42)).toBe('42')
  })
})
