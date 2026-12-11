import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'

// jsdom has no IntersectionObserver. This fake records observers and fires on demand.
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = []

  readonly root: Element | Document | null = null
  readonly rootMargin = ''
  readonly scrollMargin = ''
  readonly thresholds: number[] = []
  callback: IntersectionObserverCallback
  options: IntersectionObserverInit | undefined
  observed: Element[] = []
  disconnected = false

  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.callback = callback
    this.options = options
    FakeIntersectionObserver.instances.push(this)
  }

  observe(target: Element) {
    this.observed.push(target)
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true
  }

  takeRecords(): IntersectionObserverEntry[] {
    return []
  }

  fire(target: Element, isIntersecting: boolean) {
    const entry = { target, isIntersecting } as IntersectionObserverEntry
    this.callback([entry], this)
  }
}

function latestObserver(): FakeIntersectionObserver {
  const observer = FakeIntersectionObserver.instances.at(-1)
  if (!observer) throw new Error('no IntersectionObserver was created')
  return observer
}

// Attaches a fresh element through the hook's callback ref.
function attach(ref: (node: Element | null) => void): Element {
  const target = document.createElement('div')
  act(() => {
    ref(target)
  })
  return target
}

describe('useIntersectionObserver', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    FakeIntersectionObserver.instances = []
  })

  it('reports intersection', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const { result } = renderHook(() =>
      useIntersectionObserver({ rootMargin: '200px', threshold: [0, 1] }),
    )
    expect(result.current.isIntersecting).toBe(false)

    const target = attach(result.current.ref)
    const observer = latestObserver()
    expect(observer.observed).toEqual([target])
    expect(observer.options?.rootMargin).toBe('200px')
    expect(observer.options?.threshold).toEqual([0, 1])
    act(() => {
      observer.fire(target, true)
    })
    expect(result.current.isIntersecting).toBe(true)
    expect(result.current.entry?.target).toBe(target)
    act(() => {
      observer.fire(target, false)
    })
    expect(result.current.isIntersecting).toBe(false)
  })

  it('does not observe while disabled', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const { result } = renderHook(() =>
      useIntersectionObserver({ enabled: false }),
    )

    attach(result.current.ref)

    expect(FakeIntersectionObserver.instances).toHaveLength(0)
  })

  it('disconnects once', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const { result } = renderHook(() => useIntersectionObserver({ once: true }))
    const target = attach(result.current.ref)
    const observer = latestObserver()

    act(() => {
      observer.fire(target, true)
    })

    expect(result.current.isIntersecting).toBe(true)
    expect(observer.disconnected).toBe(true)
  })

  it('disconnects on unmount', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const { result, unmount } = renderHook(() => useIntersectionObserver())
    attach(result.current.ref)
    const observer = latestObserver()

    unmount()

    expect(observer.disconnected).toBe(true)
  })

  it('disconnects when the node is replaced by null', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const { result } = renderHook(() => useIntersectionObserver())
    attach(result.current.ref)
    const observer = latestObserver()

    act(() => {
      result.current.ref(null)
    })

    expect(observer.disconnected).toBe(true)
  })

  it('falls back when unsupported', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { result } = renderHook(() => useIntersectionObserver())

    expect(() => attach(result.current.ref)).not.toThrow()
    expect(result.current.isIntersecting).toBe(true)
    expect(result.current.entry).toBeNull()
  })
})
