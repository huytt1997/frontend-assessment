import { useEffect, useEffectEvent, type RefObject } from 'react'

export interface ClickOutsideOptions {
  enabled?: boolean
}

type ElementRef = RefObject<HTMLElement | null>

// Calls `handler` for a pointerdown whose target is outside every given element. Pass
// several refs (for example, one for a portal) so clicks inside any of them count as inside.
export function useClickOutside(
  refs: ElementRef | ReadonlyArray<ElementRef>,
  handler: (event: PointerEvent) => void,
  options: ClickOutsideOptions = {},
): void {
  const { enabled = true } = options

  // Reads the latest refs and handler without re-subscribing on every render.
  const onPointerDown = useEffectEvent((event: PointerEvent) => {
    const list: ReadonlyArray<ElementRef> = 'current' in refs ? [refs] : refs
    const target = event.target
    const isInside =
      target instanceof Node &&
      list.some((ref) => ref.current?.contains(target) === true)
    if (!isInside) {
      handler(event)
    }
  })

  useEffect(() => {
    if (!enabled) return
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [enabled])
}
