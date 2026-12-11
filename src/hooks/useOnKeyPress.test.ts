import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useOnKeyPress } from '@/hooks/useOnKeyPress'

function press(key: string, target: EventTarget = window): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
}

describe('useOnKeyPress', () => {
  it('fires for matching keys only', () => {
    const handler = vi.fn()
    renderHook(() => useOnKeyPress('Escape', handler))

    press('Enter')
    expect(handler).not.toHaveBeenCalled()

    press('Escape')
    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0]?.[0].key).toBe('Escape')
  })

  it('accepts an array of keys', () => {
    const handler = vi.fn()
    renderHook(() => useOnKeyPress(['Enter', ' '], handler))

    press('a')
    press('Enter')
    press(' ')
    expect(handler).toHaveBeenCalledTimes(2)
  })

  it('can be disabled', () => {
    const handler = vi.fn()
    const { rerender } = renderHook(
      ({ enabled }) => useOnKeyPress('Escape', handler, { enabled }),
      { initialProps: { enabled: false } },
    )

    press('Escape')
    expect(handler).not.toHaveBeenCalled()

    rerender({ enabled: true })
    press('Escape')
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('listens on the given target and event type', () => {
    const handler = vi.fn()
    const element = document.createElement('input')
    document.body.append(element)
    renderHook(() =>
      useOnKeyPress('ArrowDown', handler, {
        target: element,
        eventType: 'keyup',
      }),
    )

    press('ArrowDown', element)
    expect(handler).not.toHaveBeenCalled()

    element.dispatchEvent(
      new KeyboardEvent('keyup', { key: 'ArrowDown', bubbles: true }),
    )
    expect(handler).toHaveBeenCalledTimes(1)
    element.remove()
  })

  it('does nothing when the target is null', () => {
    const handler = vi.fn()
    renderHook(() => useOnKeyPress('Escape', handler, { target: null }))

    press('Escape')
    expect(handler).not.toHaveBeenCalled()
  })

  it('removes the listener on unmount', () => {
    const handler = vi.fn()
    const { unmount } = renderHook(() => useOnKeyPress('Escape', handler))

    unmount()
    press('Escape')
    expect(handler).not.toHaveBeenCalled()
  })
})
