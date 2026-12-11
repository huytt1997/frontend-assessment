import { useId, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { tabBaseClasses, tabListClasses, tabStateClasses } from './tabStyles'
import type { TabItem } from './types'
import { useTabsKeyboard } from './useTabsKeyboard'

export type TabsProps = {
  label: string
  items: readonly TabItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

// WAI-ARIA tabs with automatic activation. Only the selected tab sits in the Tab
// order (tabIndex 0); the others are -1. Arrow keys, Home and End move and select.
export function Tabs({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
}: TabsProps) {
  const baseId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const isControlled = value !== undefined
  const activeIndex = resolveActiveIndex(
    items,
    isControlled ? value : uncontrolledValue,
  )
  const active = activeIndex >= 0 ? items[activeIndex] : undefined

  const select = (next: string) => {
    if (!isControlled) setUncontrolledValue(next)
    onValueChange?.(next)
  }
  const handleKeyDown = useTabsKeyboard(listRef, items, select)

  const tabId = (index: number) => `${baseId}-tab-${index}`
  const panelId = `${baseId}-panel`

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        className={tabListClasses}
      >
        {items.map((item, index) => {
          const selected = index === activeIndex
          return (
            <button
              key={item.value}
              id={tabId(index)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={selected ? panelId : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.value)}
              onKeyDown={handleKeyDown}
              className={cn(
                tabBaseClasses,
                selected
                  ? tabStateClasses.selected
                  : tabStateClasses.unselected,
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      {active ? (
        <div id={panelId} role="tabpanel" aria-labelledby={tabId(activeIndex)}>
          {active.content}
        </div>
      ) : null}
    </div>
  )
}

// The requested value when it names an enabled tab, otherwise the first enabled tab.
// Returns -1 when every tab is disabled.
function resolveActiveIndex(
  items: readonly TabItem[],
  requested: string | undefined,
): number {
  const requestedIndex = items.findIndex(
    (item) => item.value === requested && !item.disabled,
  )
  if (requestedIndex >= 0) return requestedIndex
  return items.findIndex((item) => !item.disabled)
}
