import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePrevious } from '@/hooks/usePrevious'

describe('usePrevious', () => {
  it('returns undefined first then previous value', () => {
    const { result, rerender } = renderHook(({ value }) => usePrevious(value), {
      initialProps: { value: 'a' },
    })
    expect(result.current).toBeUndefined()

    rerender({ value: 'b' })
    expect(result.current).toBe('a')

    rerender({ value: 'c' })
    expect(result.current).toBe('b')
  })

  it('ignores re-renders with same value', () => {
    const { result, rerender } = renderHook(({ value }) => usePrevious(value), {
      initialProps: { value: 1 },
    })

    rerender({ value: 2 })
    expect(result.current).toBe(1)

    rerender({ value: 2 })
    expect(result.current).toBe(1)

    rerender({ value: 2 })
    expect(result.current).toBe(1)
  })
})
