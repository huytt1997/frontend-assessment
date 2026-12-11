import { useRef } from 'react'
import { cn } from '@/lib/cn'
import {
  menuAlignClasses,
  menuItemClasses,
  menuPanelClasses,
} from './dropdownStyles'
import type { DropdownItem } from './types'
import { useMenuNavigation, type MenuFocus } from './useMenuNavigation'

export type DropdownMenuProps = {
  id: string
  labelledBy: string
  items: readonly DropdownItem[]
  align: 'start' | 'end'
  initialFocus: MenuFocus
  onSelect: (item: DropdownItem) => void
}

// Items are buttons with role="menuitem" and tabIndex -1: they are reached with the
// arrow keys, not the Tab key, so Tab leaves the menu (Dropdown closes it).
export function DropdownMenu({
  id,
  labelledBy,
  items,
  align,
  initialFocus,
  onSelect,
}: DropdownMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const onKeyDown = useMenuNavigation(menuRef, initialFocus)

  return (
    <div
      ref={menuRef}
      id={id}
      role="menu"
      tabIndex={-1}
      aria-labelledby={labelledBy}
      onKeyDown={onKeyDown}
      className={cn(menuPanelClasses, menuAlignClasses[align])}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          tabIndex={-1}
          disabled={item.disabled}
          onClick={() => {
            onSelect(item)
          }}
          className={cn(
            menuItemClasses,
            item.tone === 'danger' ? 'text-danger' : 'text-foreground',
          )}
        >
          {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
          {item.label}
        </button>
      ))}
    </div>
  )
}
