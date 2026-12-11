import { useState } from 'react'

interface PreviousState<T> {
  current: T
  previous: T | undefined
}

// Returns the last distinct value passed in (undefined on the first render). The
// comparison happens during render and the state update is applied before commit,
// so refs are not read or written during render.
export function usePrevious<T>(value: T): T | undefined {
  const [state, setState] = useState<PreviousState<T>>({
    current: value,
    previous: undefined,
  })

  if (!Object.is(state.current, value)) {
    setState({ current: value, previous: state.current })
  }

  return state.previous
}
