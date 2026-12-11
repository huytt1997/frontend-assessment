import { describe, expect, it } from 'vitest'
import { MAX_PRODUCT_ID_LENGTH, parseProductId } from './parseProductId'

describe('parseProductId', () => {
  it('returns the id without surrounding spaces', () => {
    expect(parseProductId(' ast_00001 ')).toBe('ast_00001')
  })

  it('accepts an id of exactly the maximum length', () => {
    const id = 'a'.repeat(MAX_PRODUCT_ID_LENGTH)

    expect(parseProductId(id)).toBe(id)
  })

  it.each([
    ['a missing param', undefined],
    ['an empty param', ''],
    ['a param of spaces only', '  '],
    [
      'an id one character over the maximum',
      'a'.repeat(MAX_PRODUCT_ID_LENGTH + 1),
    ],
    ['an id containing a slash', 'a/b'],
  ])('rejects %s', (_case, raw) => {
    expect(parseProductId(raw)).toBeNull()
  })
})
