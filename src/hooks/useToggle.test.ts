import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useToggle } from '@/hooks/useToggle'

describe('useToggle', () => {
  it('toggles and sets', () => {
    const { result } = renderHook(() => useToggle(false))
    const [initial, toggle, setValue] = result.current
    expect(initial).toBe(false)

    act(() => {
      toggle()
    })
    expect(result.current[0]).toBe(true)

    act(() => {
      toggle()
    })
    expect(result.current[0]).toBe(false)

    act(() => {
      setValue(true)
    })
    expect(result.current[0]).toBe(true)

    act(() => {
      setValue(true)
    })
    expect(result.current[0]).toBe(true)
  })

  it('defaults to false when no initial value is given', () => {
    const { result } = renderHook(() => useToggle())
    expect(result.current[0]).toBe(false)
  })
})
