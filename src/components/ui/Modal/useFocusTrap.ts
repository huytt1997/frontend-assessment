import { useEffect, type RefObject } from 'react'
import { useOnKeyPress } from '@/hooks/useOnKeyPress'
import { getFocusableElements } from './focusable'

export interface FocusTrapOptions {
  enabled: boolean
  containerRef: RefObject<HTMLElement | null>
  initialFocusRef?: RefObject<HTMLElement | null>
  // Checked on each Tab press: a dialog stacked under another one must not trap focus.
  isTopmost: () => boolean
}

const TAB_KEY = 'Tab'

// Traps Tab and Shift+Tab inside `containerRef` while enabled. Opening moves focus
// in (initialFocusRef, else the first focusable, else the container itself) and
// closing returns focus to the element that had it before.
export function useFocusTrap({
  enabled,
  containerRef,
  initialFocusRef,
  isTopmost,
}: FocusTrapOptions): void {
  useEffect(() => {
    const container = containerRef.current
    if (!enabled || !container) return

    const previous = document.activeElement
    const first = initialFocusRef?.current ?? getFocusableElements(container)[0]
    const target = first ?? container
    target.focus()

    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) {
        previous.focus()
      }
    }
  }, [enabled, containerRef, initialFocusRef])

  // useOnKeyPress keeps the latest handler subscribed, so this can read the
  // container ref at call time.
  const handleTab = (event: KeyboardEvent) => {
    if (!isTopmost()) return
    const container = containerRef.current
    if (!container) return

    const focusable = getFocusableElements(container)
    // Nothing to tab to: keep focus on the container so it never escapes.
    if (focusable.length === 0) {
      event.preventDefault()
      container.focus()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement
    const isInside =
      active instanceof Node &&
      container.contains(active) &&
      active !== container

    if (event.shiftKey) {
      if (!isInside || active === first) {
        event.preventDefault()
        last.focus()
      }
    } else if (!isInside || active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  useOnKeyPress(TAB_KEY, handleTab, { enabled, target: document })
}
