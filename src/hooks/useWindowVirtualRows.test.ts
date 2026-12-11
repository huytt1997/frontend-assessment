import { useRef } from 'react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWindowVirtualRows } from './useWindowVirtualRows'

const ROW_COUNT = 100
const ROW_HEIGHT_PX = 300
const VIEWPORT_HEIGHT_PX = 900
const OVERSCAN_ROWS = 2

describe('useWindowVirtualRows', () => {
  let container: HTMLElement
  let containerTop: number

  beforeEach(() => {
    vi.stubGlobal('innerHeight', VIEWPORT_HEIGHT_PX)
    container = document.createElement('div')
    containerTop = -3000
    vi.spyOn(container, 'getBoundingClientRect').mockImplementation(
      () => ({ top: containerTop }) as DOMRect,
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  function renderRows() {
    return renderHook(() => {
      const containerRef = useRef<HTMLElement>(container)
      return useWindowVirtualRows({
        containerRef,
        rowCount: ROW_COUNT,
        rowHeight: ROW_HEIGHT_PX,
        overscanRows: OVERSCAN_ROWS,
      })
    })
  }

  it('mounts only visible rows plus overscan', () => {
    const { result } = renderRows()

    expect(result.current).toEqual({
      startRow: 8,
      endRow: 15,
      offsetTop: 8 * ROW_HEIGHT_PX,
      totalHeight: ROW_COUNT * ROW_HEIGHT_PX,
    })
  })

  it('updates the range when the page scrolls', () => {
    const { result } = renderRows()

    containerTop = -3300
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })

    expect(result.current.startRow).toBe(9)
    expect(result.current.endRow).toBe(16)
  })

  it('treats a container below the viewport top as unscrolled', () => {
    containerTop = 200
    const { result } = renderRows()

    expect(result.current.startRow).toBe(0)
  })
})
