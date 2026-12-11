import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { describedBy, deriveFieldIds, useFieldIds } from './fieldIds'

describe('deriveFieldIds', () => {
  it('derives description and error ids from the input id', () => {
    expect(deriveFieldIds('email')).toEqual({
      inputId: 'email',
      descriptionId: 'email-description',
      errorId: 'email-error',
    })
  })
})

describe('describedBy', () => {
  it('lists description then error ids', () => {
    expect(describedBy({ descriptionId: 'd-1', errorId: 'e-1' })).toBe(
      'd-1 e-1',
    )
  })

  it('lists only the ids that are rendered', () => {
    expect(describedBy({ errorId: 'e-1' })).toBe('e-1')
    expect(describedBy({ descriptionId: 'd-1' })).toBe('d-1')
  })

  it('returns undefined when nothing is rendered', () => {
    expect(describedBy({})).toBeUndefined()
  })

  it('appends extra ids supplied by the caller', () => {
    expect(describedBy({ errorId: 'e-1' }, 'hint-1')).toBe('e-1 hint-1')
    expect(describedBy({}, 'hint-1')).toBe('hint-1')
  })
})

describe('useFieldIds', () => {
  it('uses the supplied id when one is given', () => {
    const { result } = renderHook(() => useFieldIds('custom'))
    expect(result.current.inputId).toBe('custom')
    expect(result.current.errorId).toBe('custom-error')
  })

  it('generates distinct ids when fields share a name', () => {
    const first = renderHook(() => useFieldIds())
    const second = renderHook(() => useFieldIds())
    expect(first.result.current.inputId).not.toBe(second.result.current.inputId)
  })
})
