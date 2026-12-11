import {
  useEffect,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from 'react'

export type MenuFocus = 'first' | 'last'

// Only enabled items take part in arrow-key navigation (disabled ones are skipped).
const ENABLED_ITEM_SELECTOR = '[role="menuitem"]:not([disabled])'

function getEnabledItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(ENABLED_ITEM_SELECTOR))
}

// Focuses the first or last enabled item on mount, and returns the keydown handler
// for ArrowUp/ArrowDown (wrapping), Home and End.
export function useMenuNavigation(
  menuRef: RefObject<HTMLElement | null>,
  initialFocus: MenuFocus,
): (event: ReactKeyboardEvent<HTMLElement>) => void {
  useEffect(() => {
    const menu = menuRef.current
    if (!menu) return
    const items = getEnabledItems(menu)
    const target = initialFocus === 'first' ? items[0] : items[items.length - 1]
    target?.focus()
  }, [menuRef, initialFocus])

  return (event) => {
    const menu = menuRef.current
    if (!menu) return
    const items = getEnabledItems(menu)
    if (items.length === 0) return

    const current = items.indexOf(document.activeElement as HTMLElement)
    const last = items.length - 1
    let next: HTMLElement | undefined
    switch (event.key) {
      case 'ArrowDown':
        next = items[(current + 1) % items.length]
        break
      case 'ArrowUp':
        next = current <= 0 ? items[last] : items[current - 1]
        break
      case 'Home':
        next = items[0]
        break
      case 'End':
        next = items[last]
        break
      default:
        return
    }
    event.preventDefault()
    next?.focus()
  }
}
