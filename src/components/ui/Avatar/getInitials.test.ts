import { describe, expect, it } from 'vitest'
import { getInitials } from './getInitials'

describe('getInitials', () => {
  it('derives initials', () => {
    expect(getInitials('Ada Lovelace')).toBe('AL')
    expect(getInitials('cher')).toBe('C')
    expect(getInitials('Mary Ann Smith')).toBe('MS')
    expect(getInitials('  Ada   Lovelace  ')).toBe('AL')
  })

  it('returns an empty string for empty or whitespace-only names', () => {
    expect(getInitials('')).toBe('')
    expect(getInitials('   ')).toBe('')
  })
})
