import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react'
import type { TabItem } from './types'

// Index of the tab to move to, or undefined when the key is not a tab-navigation key.
// Only enabled tabs take part: disabled ones are skipped. Arrow keys wrap.
// A currentIndex that is not an enabled tab (-1) starts from the edge.
export function getTargetTabIndex(
  key: string,
  currentIndex: number,
  items: readonly TabItem[],
): number | undefined {
  const enabled = items.flatMap((item, index) => (item.disabled ? [] : [index]))
  if (enabled.length === 0) return undefined

  const position = enabled.indexOf(currentIndex)
  const last = enabled.length - 1
  switch (key) {
    case 'ArrowRight':
      return enabled[(position + 1) % enabled.length]
    case 'ArrowLeft':
      return enabled[position <= 0 ? last : position - 1]
    case 'Home':
      return enabled[0]
    case 'End':
      return enabled[last]
    default:
      return undefined
  }
}

// Returns the keydown handler for the tablist. Navigation moves focus to the target
// tab and activates it (automatic activation), so arrow keys alone change the panel.
export function useTabsKeyboard(
  listRef: RefObject<HTMLElement | null>,
  items: readonly TabItem[],
  onActivate: (value: string) => void,
): (event: ReactKeyboardEvent<HTMLElement>) => void {
  return (event) => {
    const list = listRef.current
    if (!list) return
    const tabs = Array.from(
      list.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    )
    const currentIndex =
      event.target instanceof HTMLButtonElement
        ? tabs.indexOf(event.target)
        : -1
    const targetIndex = getTargetTabIndex(event.key, currentIndex, items)
    if (targetIndex === undefined) return

    event.preventDefault()
    const target = tabs[targetIndex]
    const item = items[targetIndex]
    if (!target || !item) return
    target.focus()
    onActivate(item.value)
  }
}
