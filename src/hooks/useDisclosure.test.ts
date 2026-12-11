import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useDisclosure } from '@/hooks/useDisclosure'

describe('useDisclosure', () => {
  it('opens, closes and toggles', () => {
    const { result } = renderHook(() => useDisclosure())
    expect(result.current.isOpen).toBe(false)

    act(() => {
      result.current.open()
    })
    expect(result.current.isOpen).toBe(true)

    act(() => {
      result.current.close()
    })
    expect(result.current.isOpen).toBe(false)

    act(() => {
      result.current.toggle()
    })
    expect(result.current.isOpen).toBe(true)

    act(() => {
      result.current.toggle()
    })
    expect(result.current.isOpen).toBe(false)
  })

  it('starts open when given true', () => {
    const { result } = renderHook(() => useDisclosure(true))
    expect(result.current.isOpen).toBe(true)
  })

  it('keeps handler identity stable', () => {
    const { result } = renderHook(() => useDisclosure())
    const first = result.current

    act(() => {
      first.open()
    })

    const second = result.current
    expect(second.isOpen).toBe(true)
    expect(second.open).toBe(first.open)
    expect(second.close).toBe(first.close)
    expect(second.toggle).toBe(first.toggle)
  })
})
