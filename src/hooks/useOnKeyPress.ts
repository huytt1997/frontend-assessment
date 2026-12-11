import { useEffect, useEffectEvent } from 'react'

export interface OnKeyPressOptions {
  enabled?: boolean
  // Defaults to window. Pass null (for example, a ref that is not mounted yet) to listen to nothing.
  target?: Window | Document | HTMLElement | null
  eventType?: 'keydown' | 'keyup'
}

// Calls `handler` when a keyboard event's `key` matches one of `keys`.
export function useOnKeyPress(
  keys: string | ReadonlyArray<string>,
  handler: (event: KeyboardEvent) => void,
  options: OnKeyPressOptions = {},
): void {
  const { enabled = true, target, eventType = 'keydown' } = options

  // Reads the latest keys and handler without re-subscribing on every render.
  const onKey = useEffectEvent((event: Event) => {
    if (!(event instanceof KeyboardEvent)) return
    const list: ReadonlyArray<string> = typeof keys === 'string' ? [keys] : keys
    if (list.includes(event.key)) {
      handler(event)
    }
  })

  useEffect(() => {
    const node: EventTarget | null = target === undefined ? window : target
    if (!enabled || node === null) return
    node.addEventListener(eventType, onKey)
    return () => {
      node.removeEventListener(eventType, onKey)
    }
  }, [enabled, target, eventType])
}
