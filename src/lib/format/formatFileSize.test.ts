import { describe, expect, it } from 'vitest'
import { formatFileSize } from './formatFileSize'

describe('formatFileSize', () => {
  it('formats unit boundaries', () => {
    expect(formatFileSize(0)).toBe('0 B')
    expect(formatFileSize(1023)).toBe('1023 B')
    expect(formatFileSize(1024)).toBe('1 KB')
    expect(formatFileSize(1536)).toBe('1.5 KB')
    expect(formatFileSize(1024 ** 2)).toBe('1 MB')
    expect(formatFileSize(5 * 1024 ** 4)).toBe('5 TB')
  })

  it('rounds up to the next unit instead of printing 1024 of a unit', () => {
    expect(formatFileSize(1024 ** 2 - 1)).toBe('1 MB')
  })

  it('honors the decimals option', () => {
    expect(formatFileSize(1300, { decimals: 2 })).toBe('1.27 KB')
  })

  it('returns placeholder for invalid sizes', () => {
    expect(formatFileSize(-1)).toBe('—')
    expect(formatFileSize(Number.NaN)).toBe('—')
    expect(formatFileSize(Number.POSITIVE_INFINITY)).toBe('—')
    expect(formatFileSize(Number.NEGATIVE_INFINITY)).toBe('—')
  })
})
