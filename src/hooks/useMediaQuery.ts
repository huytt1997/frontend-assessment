import { useCallback, useSyncExternalStore } from 'react'

// Server rendering and environments without matchMedia have no viewport to match against.
const UNAVAILABLE_MATCH = false

function getMediaQueryList(query: string): MediaQueryList | null {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return null
  }
  return window.matchMedia(query)
}

// Reads the match state through useSyncExternalStore, so the first client render already
// has the right value and the hook updates on the media query's `change` event.
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = getMediaQueryList(query)
      if (list === null) return () => {}
      list.addEventListener('change', onChange)
      return () => {
        list.removeEventListener('change', onChange)
      }
    },
    [query],
  )

  const getSnapshot = useCallback(
    () => getMediaQueryList(query)?.matches ?? UNAVAILABLE_MATCH,
    [query],
  )

  return useSyncExternalStore(subscribe, getSnapshot, () => UNAVAILABLE_MATCH)
}
