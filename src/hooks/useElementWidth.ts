import { useLayoutEffect, useState, type RefObject } from 'react'

// The element's layout width, kept current by a ResizeObserver. 0 until the element mounts.
// Without ResizeObserver (jsdom, very old browsers) it re-measures on window resize instead.
export function useElementWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0)

  // Layout effect: the width is measured before the first paint, so the grid never flashes two columns.
  useLayoutEffect(() => {
    const element = ref.current
    if (element === null) return
    const measure = () => {
      setWidth(element.clientWidth)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure, { passive: true })
      return () => {
        window.removeEventListener('resize', measure)
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [ref])

  return width
}
