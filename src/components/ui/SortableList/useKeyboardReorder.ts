import { useState } from 'react'

// A keyboard move in progress. `key` identifies the picked item and `target` is
// its position in the current items array. The order is derived from props on
// every render, so a parent that changes items mid-move does not leave stale state.
export type KeyboardReorderSession = {
  key: string
  target: number
}

export function useKeyboardReorder() {
  const [session, setSession] = useState<KeyboardReorderSession | null>(null)

  return {
    session,
    start: (key: string, target: number) => setSession({ key, target }),
    moveTo: (target: number) =>
      setSession((current) => (current ? { ...current, target } : current)),
    end: () => setSession(null),
  }
}
