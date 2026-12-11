import { useEffect, useState, type RefObject } from 'react'
import type { Size2D } from './viewTransform'

const EMPTY_SIZE: Size2D = { width: 0, height: 0 }

// Tracks the layout size of the element behind `ref`. The view transform depends on it.
export function useElementSize(ref: RefObject<HTMLElement | null>): Size2D {
  const [size, setSize] = useState<Size2D>(EMPTY_SIZE)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      setSize({ width: element.clientWidth, height: element.clientHeight })
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [ref])

  return size
}
