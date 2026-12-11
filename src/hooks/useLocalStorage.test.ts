import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLocalStorage } from '@/hooks/useLocalStorage'

const KEY = 'k'

// Serializes every logged argument, including the context objects that String() would flatten.
function loggedText(spy: { mock: { calls: unknown[][] } }): string {
  return spy.mock.calls.map((args) => JSON.stringify(args)).join(' ')
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number'
}

describe('useLocalStorage', () => {
  let warn: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    localStorage.clear()
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('reads, writes and removes', () => {
    localStorage.setItem(KEY, '5')
    const { result } = renderHook(() => useLocalStorage(KEY, 1))
    expect(result.current[0]).toBe(5)

    act(() => {
      result.current[1](6)
    })
    expect(result.current[0]).toBe(6)
    expect(localStorage.getItem(KEY)).toBe('6')

    act(() => {
      result.current[1]((previous) => previous + 1)
    })
    expect(result.current[0]).toBe(7)
    expect(localStorage.getItem(KEY)).toBe('7')

    act(() => {
      result.current[2]()
    })
    expect(result.current[0]).toBe(1)
    expect(localStorage.getItem(KEY)).toBeNull()
    expect(warn).not.toHaveBeenCalled()
  })

  it('uses the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, 'start'))
    expect(result.current[0]).toBe('start')
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('falls back on corrupt json', () => {
    localStorage.setItem(KEY, '{not json')
    const { result } = renderHook(() => useLocalStorage(KEY, 1))

    expect(result.current[0]).toBe(1)
    expect(warn).toHaveBeenCalledTimes(1)
    // The warning names the key but never repeats the stored value.
    const logged = loggedText(warn)
    expect(logged).toContain(KEY)
    expect(logged).not.toContain('{not json')
  })

  it('falls back when validator rejects', () => {
    localStorage.setItem(KEY, JSON.stringify('oops'))
    const { result } = renderHook(() =>
      useLocalStorage<number>(KEY, 1, { validate: isNumber }),
    )

    expect(result.current[0]).toBe(1)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(loggedText(warn)).toContain(KEY)
  })

  it('keeps a stored value that the validator accepts', () => {
    localStorage.setItem(KEY, '9')
    const { result } = renderHook(() =>
      useLocalStorage<number>(KEY, 1, { validate: isNumber }),
    )

    expect(result.current[0]).toBe(9)
    expect(warn).not.toHaveBeenCalled()
  })

  it('works in memory when storage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota', 'QuotaExceededError')
    })
    const { result } = renderHook(() => useLocalStorage(KEY, 1))

    act(() => {
      result.current[1](2)
    })
    expect(result.current[0]).toBe(2)
    expect(localStorage.getItem(KEY)).toBeNull()
    expect(warn).toHaveBeenCalled()
    expect(loggedText(warn)).toContain(KEY)
  })

  it('syncs across tabs', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, 1))

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: KEY, newValue: '42' }),
      )
    })
    expect(result.current[0]).toBe(42)

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: KEY, newValue: null }),
      )
    })
    expect(result.current[0]).toBe(1)
  })

  it('ignores storage events for other keys', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, 1))

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', { key: 'other', newValue: '42' }),
      )
    })
    expect(result.current[0]).toBe(1)
  })

  it('reloads the value when the key changes', () => {
    localStorage.setItem('a', '10')
    localStorage.setItem('b', '20')
    const { result, rerender } = renderHook(
      ({ storageKey }) => useLocalStorage(storageKey, 0),
      {
        initialProps: { storageKey: 'a' },
      },
    )
    expect(result.current[0]).toBe(10)

    rerender({ storageKey: 'b' })
    expect(result.current[0]).toBe(20)
  })
})
