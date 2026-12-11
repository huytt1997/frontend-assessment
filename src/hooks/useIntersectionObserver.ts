import { useCallback, useEffect, useState } from 'react'

export type UseIntersectionObserverOptions = {
  root?: Element | null
  rootMargin?: string
  threshold?: number | number[]
  // When false, no observer is attached. The last reported state is kept.
  enabled?: boolean
  // When true, the observer disconnects after the first intersection.
  once?: boolean
}

export type UseIntersectionObserverResult = {
  ref: (node: Element | null) => void
  isIntersecting: boolean
  entry: IntersectionObserverEntry | null
}

type Observation = {
  isIntersecting: boolean
  entry: IntersectionObserverEntry | null
}

const INITIAL_OBSERVATION: Observation = { isIntersecting: false, entry: null }

// Without IntersectionObserver (jsdom, old browsers) content must still render,
// so the hook reports it as visible.
const UNSUPPORTED_IS_INTERSECTING = true
const THRESHOLD_SEPARATOR = ','

// Reports the intersection state of the node passed to `ref`. The node is held
// in state so the observer follows it, and the observer is disconnected when
// the node changes or the component unmounts.
export function useIntersectionObserver(
  options: UseIntersectionObserverOptions = {},
): UseIntersectionObserverResult {
  const {
    root = null,
    rootMargin = '0px',
    threshold = 0,
    enabled = true,
    once = false,
  } = options
  const [node, setNode] = useState<Element | null>(null)
  const [observation, setObservation] =
    useState<Observation>(INITIAL_OBSERVATION)

  // A numeric key keeps a threshold array literal from re-running the effect on every render.
  const thresholdKey = Array.isArray(threshold)
    ? threshold.join(THRESHOLD_SEPARATOR)
    : String(threshold)

  const ref = useCallback((next: Element | null) => {
    setNode(next)
  }, [])

  useEffect(() => {
    if (!node || !enabled || typeof IntersectionObserver === 'undefined') {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries.at(-1)
        if (!latest) return
        setObservation({ isIntersecting: latest.isIntersecting, entry: latest })
        if (once && latest.isIntersecting) observer.disconnect()
      },
      {
        root,
        rootMargin,
        threshold: thresholdKey.split(THRESHOLD_SEPARATOR).map(Number),
      },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
    }
  }, [node, enabled, once, root, rootMargin, thresholdKey])

  const isSupported = typeof IntersectionObserver !== 'undefined'

  return {
    ref,
    isIntersecting: isSupported
      ? observation.isIntersecting
      : UNSUPPORTED_IS_INTERSECTING,
    entry: isSupported ? observation.entry : null,
  }
}
