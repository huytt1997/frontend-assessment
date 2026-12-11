import { useCallback, useState } from 'react'

// Boolean state with a flip action and an explicit setter. The tuple shape matches
// React's useState, so callers can destructure it the same way.
export function useToggle(
  initial = false,
): readonly [boolean, () => void, (value: boolean) => void] {
  const [value, setValue] = useState(initial)
  const toggle = useCallback(() => {
    setValue((current) => !current)
  }, [])

  return [value, toggle, setValue] as const
}
