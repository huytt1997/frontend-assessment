import { useRef } from 'react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useElementWidth } from './useElementWidth'

type ResizeCallback = () => void

describe('useElementWidth', () => {
  let resizeCallbacks: ResizeCallback[]

  beforeEach(() => {
    resizeCallbacks = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeCallback) {
          resizeCallbacks.push(callback)
        }
        observe() {}
        disconnect() {}
      },
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reports the element width and follows resizes', () => {
    const element = document.createElement('div')
    let width = 1280
    Object.defineProperty(element, 'clientWidth', {
      configurable: true,
      get: () => width,
    })
    const { result } = renderHook(() => {
      const ref = useRef<HTMLElement>(element)
      return useElementWidth(ref)
    })

    expect(result.current).toBe(1280)

    width = 390
    act(() => {
      resizeCallbacks.forEach((callback) => callback())
    })

    expect(result.current).toBe(390)
  })

  it('reports 0 while no element is attached', () => {
    const { result } = renderHook(() => {
      const ref = useRef<HTMLElement | null>(null)
      return useElementWidth(ref)
    })

    expect(result.current).toBe(0)
  })
})

// Without ResizeObserver (jsdom, very old browsers) the width follows window resizes.
describe('useElementWidth without ResizeObserver', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('measures on mount and on window resize', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const element = document.createElement('div')
    let width = 800
    Object.defineProperty(element, 'clientWidth', {
      configurable: true,
      get: () => width,
    })
    const { result } = renderHook(() => {
      const ref = useRef<HTMLElement>(element)
      return useElementWidth(ref)
    })
    expect(result.current).toBe(800)

    width = 300
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })

    expect(result.current).toBe(300)
  })
})
