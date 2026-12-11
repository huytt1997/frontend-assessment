import { describe, expect, it } from 'vitest'
import { MAX_SEARCH_LENGTH, normalizeSearchQuery } from './normalizeSearchQuery'

describe('normalizeSearchQuery', () => {
  it('returns an empty string for a missing query', () => {
    expect(normalizeSearchQuery(null)).toBe('')
    expect(normalizeSearchQuery(undefined)).toBe('')
  })

  it('trims surrounding whitespace', () => {
    expect(normalizeSearchQuery('  oak ')).toBe('oak')
  })

  it('caps the query at MAX_SEARCH_LENGTH characters', () => {
    const tooLong = 'a'.repeat(MAX_SEARCH_LENGTH + 1)

    expect(MAX_SEARCH_LENGTH).toBe(100)
    expect(normalizeSearchQuery(tooLong)).toBe('a'.repeat(MAX_SEARCH_LENGTH))
  })
})
