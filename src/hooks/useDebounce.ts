import { useEffect, useState } from 'react'

export const DEFAULT_DEBOUNCE_MS = 300

// Returns `value` once it has stayed unchanged for `delayMs`. Every change restarts
// the timer, and the pending timer is cleared on unmount.
export function useDebounce<T>(
  value: T,
  delayMs: number = DEFAULT_DEBOUNCE_MS,
): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebounced(value)
    }, delayMs)
    return () => {
      clearTimeout(timerId)
    }
  }, [value, delayMs])

  return debounced
}
