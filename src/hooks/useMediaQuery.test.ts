import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMediaQuery } from '@/hooks/useMediaQuery'

interface FakeMediaQueryList {
  matches: boolean
  media: string
  addEventListener: (type: 'change', listener: () => void) => void
  removeEventListener: (type: 'change', listener: () => void) => void
  setMatches: (matches: boolean) => void
}

// jsdom has no matchMedia. This fake stands in for it and can fire `change`.
function stubMatchMedia(initialMatches: boolean): FakeMediaQueryList {
  const listeners = new Set<() => void>()
  const list: FakeMediaQueryList = {
    matches: initialMatches,
    media: '',
    addEventListener: (_type, listener) => {
      listeners.add(listener)
    },
    removeEventListener: (_type, listener) => {
      listeners.delete(listener)
    },
    setMatches: (matches) => {
      list.matches = matches
      listeners.forEach((listener) => {
        listener()
      })
    },
  }
  vi.stubGlobal('matchMedia', (query: string) => {
    list.media = query
    return list
  })
  return list
}

describe('useMediaQuery', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reflects and updates matches', () => {
    const fake = stubMatchMedia(false)
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'))
    expect(result.current).toBe(false)
    expect(fake.media).toBe('(min-width: 768px)')

    act(() => {
      fake.setMatches(true)
    })
    expect(result.current).toBe(true)

    act(() => {
      fake.setMatches(false)
    })
    expect(result.current).toBe(false)
  })

  it('returns false without matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined)
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'))
    expect(result.current).toBe(false)
  })
})
