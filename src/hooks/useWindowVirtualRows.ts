import { useEffect, useState, type RefObject } from 'react'
import { getVirtualRange } from '@/lib/getVirtualRange'

export type WindowVirtualRowsOptions = {
  containerRef: RefObject<HTMLElement | null>
  rowCount: number
  rowHeight: number
  overscanRows: number
}

export type WindowVirtualRows = {
  startRow: number
  endRow: number
  offsetTop: number
  totalHeight: number
}

type WindowMetrics = { scrollTop: number; viewportHeight: number }

// How far the container has scrolled past the top of the window, never negative.
function readMetrics(container: HTMLElement | null): WindowMetrics {
  const top = container?.getBoundingClientRect().top ?? 0
  return {
    scrollTop: Math.max(0, -top),
    viewportHeight: window.innerHeight,
  }
}

// Window-scroll virtualization for a list whose rows have a fixed height. Only rows inside
// the viewport (plus overscan) are reported as mounted; the rest are represented by spacer height.
export function useWindowVirtualRows({
  containerRef,
  rowCount,
  rowHeight,
  overscanRows,
}: WindowVirtualRowsOptions): WindowVirtualRows {
  const [metrics, setMetrics] = useState<WindowMetrics>({
    scrollTop: 0,
    viewportHeight: 0,
  })

  useEffect(() => {
    const update = () => {
      setMetrics(readMetrics(containerRef.current))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [containerRef])

  const range = getVirtualRange({
    scrollTop: metrics.scrollTop,
    viewportHeight: metrics.viewportHeight,
    itemHeight: rowHeight,
    itemCount: rowCount,
    overscan: overscanRows,
  })
  return {
    startRow: range.start,
    endRow: range.end,
    offsetTop: range.offsetTop,
    totalHeight: range.totalHeight,
  }
}
