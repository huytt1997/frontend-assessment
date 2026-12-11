import { describe, expect, it } from 'vitest'
import { cn } from '@/lib/cn'

describe('cn', () => {
  it('joins strings, arrays and object maps', () => {
    expect(cn('a', ['b', { c: true, d: false }])).toBe('a b c')
  })

  it('drops falsy values', () => {
    expect(
      cn('a', ['b', { c: true, d: false }], null, undefined, false, '', 0),
    ).toBe('a b c')
  })

  it('returns empty string for no input', () => {
    expect(cn()).toBe('')
    expect(cn({ x: null })).toBe('')
  })
})
