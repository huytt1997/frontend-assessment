import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useHotkeys } from '@/hooks/useHotkeys'
import type { HotkeyBinding } from '@/lib/hotkeys'

const MAC = { isMac: true }

function binding(overrides: Partial<HotkeyBinding> = {}): HotkeyBinding {
  return {
    combo: 'mod+k',
    description: 'Search',
    handler: vi.fn(),
    ...overrides,
  }
}

function press(
  key: string,
  init: KeyboardEventInit = {},
  target: EventTarget = document.body,
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  })
  target.dispatchEvent(event)
  return event
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('useHotkeys', () => {
  it('fires and prevents default', () => {
    const handler = vi.fn()
    renderHook(() => useHotkeys([binding({ handler })], MAC))

    const event = press('k', { metaKey: true })

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler).toHaveBeenCalledWith(event)
    expect(event.defaultPrevented).toBe(true)
  })

  it('leaves the default action alone when preventDefault is false', () => {
    const handler = vi.fn()
    renderHook(() =>
      useHotkeys([binding({ handler, preventDefault: false })], MAC),
    )

    const event = press('k', { metaKey: true })

    expect(handler).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(false)
  })

  it('ignores inputs unless allowed', () => {
    const plain = vi.fn()
    const allowed = vi.fn()
    renderHook(() =>
      useHotkeys(
        [
          binding({ combo: '?', handler: plain }),
          binding({ combo: 'mod+j', handler: allowed, allowInInputs: true }),
        ],
        MAC,
      ),
    )
    const input = document.createElement('input')
    document.body.append(input)

    press('?', {}, input)
    expect(plain).not.toHaveBeenCalled()

    press('j', { metaKey: true }, input)
    expect(allowed).toHaveBeenCalledTimes(1)
  })

  it('ignores handled events', () => {
    const handler = vi.fn()
    // An earlier document listener claims the key first, as a dialog would.
    const claim = (event: KeyboardEvent) => {
      event.preventDefault()
    }
    document.addEventListener('keydown', claim)
    try {
      renderHook(() => useHotkeys([binding({ handler })], MAC))

      press('k', { metaKey: true })

      expect(handler).not.toHaveBeenCalled()
    } finally {
      document.removeEventListener('keydown', claim)
    }
  })

  it('skips events that the canHandle guard rejects', () => {
    const handler = vi.fn()
    const canHandle = vi.fn(() => false)
    renderHook(() =>
      useHotkeys([binding({ handler })], { isMac: true, canHandle }),
    )

    press('k', { metaKey: true })

    expect(canHandle).toHaveBeenCalledTimes(1)
    expect(handler).not.toHaveBeenCalled()
  })

  it('cleans up', () => {
    const handler = vi.fn()
    const { unmount } = renderHook(() =>
      useHotkeys([binding({ handler })], MAC),
    )
    unmount()
    press('k', { metaKey: true })
    expect(handler).not.toHaveBeenCalled()

    const disabled = vi.fn()
    const { rerender } = renderHook(
      ({ enabled }) =>
        useHotkeys([binding({ handler: disabled })], { isMac: true, enabled }),
      { initialProps: { enabled: false } },
    )
    press('k', { metaKey: true })
    expect(disabled).not.toHaveBeenCalled()

    rerender({ enabled: true })
    press('k', { metaKey: true })
    expect(disabled).toHaveBeenCalledTimes(1)
  })
})
