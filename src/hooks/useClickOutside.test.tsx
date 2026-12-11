import { renderHook } from '@testing-library/react'
import type { RefObject } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useClickOutside } from '@/hooks/useClickOutside'

type Target = RefObject<HTMLElement | null>

function pointerDown(target: Element): void {
  target.dispatchEvent(new Event('pointerdown', { bubbles: true }))
}

describe('useClickOutside', () => {
  let container: HTMLDivElement
  let inside: HTMLDivElement
  let outside: HTMLDivElement

  beforeEach(() => {
    container = document.createElement('div')
    inside = document.createElement('div')
    outside = document.createElement('div')
    container.append(inside)
    document.body.append(container, outside)
  })

  afterEach(() => {
    container.remove()
    outside.remove()
  })

  it('fires outside only', () => {
    const handler = vi.fn()
    const ref: Target = { current: inside }
    renderHook(() => useClickOutside(ref, handler))

    pointerDown(inside)
    expect(handler).not.toHaveBeenCalled()

    pointerDown(outside)
    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0]?.[0].target).toBe(outside)
  })

  it('supports multiple refs', () => {
    const handler = vi.fn()
    const portal = document.createElement('div')
    document.body.append(portal)
    const refs: Target[] = [{ current: inside }, { current: portal }]
    renderHook(() => useClickOutside(refs, handler))

    pointerDown(inside)
    pointerDown(portal)
    expect(handler).not.toHaveBeenCalled()

    pointerDown(outside)
    expect(handler).toHaveBeenCalledTimes(1)
    portal.remove()
  })

  it('treats a ref with no element as not containing the click', () => {
    const handler = vi.fn()
    const ref: Target = { current: null }
    renderHook(() => useClickOutside(ref, handler))

    pointerDown(inside)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('can be disabled', () => {
    const handler = vi.fn()
    const ref: Target = { current: inside }
    const { rerender } = renderHook(
      ({ enabled }) => useClickOutside(ref, handler, { enabled }),
      { initialProps: { enabled: false } },
    )

    pointerDown(outside)
    expect(handler).not.toHaveBeenCalled()

    rerender({ enabled: true })
    pointerDown(outside)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('calls the latest handler without re-subscribing', () => {
    const first = vi.fn()
    const second = vi.fn()
    const ref: Target = { current: inside }
    const { rerender } = renderHook(
      ({ handler }) => useClickOutside(ref, handler),
      {
        initialProps: { handler: first },
      },
    )

    rerender({ handler: second })
    pointerDown(outside)

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('removes the listener on unmount', () => {
    const handler = vi.fn()
    const ref: Target = { current: inside }
    const { unmount } = renderHook(() => useClickOutside(ref, handler))

    unmount()
    pointerDown(outside)
    expect(handler).not.toHaveBeenCalled()
  })
})
