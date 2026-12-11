import {
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import { ChevronDown } from 'lucide-react'
import { Button, type ButtonVariant } from '@/components/ui/Button'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useDisclosure } from '@/hooks/useDisclosure'
import { useOnKeyPress } from '@/hooks/useOnKeyPress'
import { DropdownMenu } from './DropdownMenu'
import { isModalOutside } from './isModalOutside'
import type { DropdownItem } from './types'
import type { MenuFocus } from './useMenuNavigation'

const ESCAPE_KEY = 'Escape'
const TAB_KEY = 'Tab'
const DEFAULT_TRIGGER_VARIANT: ButtonVariant = 'outline'

export type DropdownProps = {
  label: ReactNode
  items: readonly DropdownItem[]
  align?: 'start' | 'end'
  triggerVariant?: ButtonVariant
}

// Menu-button pattern: the trigger opens a role="menu". Escape closes it and returns
// focus to the trigger. Tab and an outside click close it without moving focus.
export function Dropdown({
  label,
  items,
  align = 'start',
  triggerVariant = DEFAULT_TRIGGER_VARIANT,
}: DropdownProps) {
  const menuId = useId()
  const triggerId = useId()
  const wrapperRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { isOpen, open, close } = useDisclosure()
  const [initialFocus, setInitialFocus] = useState<MenuFocus>('first')

  const openWith = (focus: MenuFocus) => {
    setInitialFocus(focus)
    open()
  }

  const dismiss = () => {
    close()
    triggerRef.current?.focus()
  }

  // Stopping propagation keeps an Escape handled here from also closing an
  // enclosing Modal, which listens on window. A Modal opened over this menu
  // from elsewhere owns the Escape instead, so this menu leaves it alone.
  useOnKeyPress(
    ESCAPE_KEY,
    (event) => {
      if (isModalOutside(wrapperRef.current)) return
      event.stopPropagation()
      dismiss()
    },
    { enabled: isOpen, target: document },
  )
  // A Modal opened over this menu owns Tab and outside clicks too. Closing here
  // would remove the focused menuitem, so focus could not return on Modal close.
  useOnKeyPress(
    TAB_KEY,
    () => {
      if (isModalOutside(wrapperRef.current)) return
      close()
    },
    { enabled: isOpen, target: document },
  )
  useClickOutside(
    wrapperRef,
    () => {
      if (isModalOutside(wrapperRef.current)) return
      close()
    },
    { enabled: isOpen },
  )

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openWith('first')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openWith('last')
    }
  }

  const handleSelect = (item: DropdownItem) => {
    item.onSelect()
    dismiss()
  }

  return (
    <div ref={wrapperRef} className="relative inline-flex">
      <Button
        ref={triggerRef}
        id={triggerId}
        variant={triggerVariant}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onKeyDown={handleTriggerKeyDown}
        onClick={() => {
          if (isOpen) close()
          else openWith('first')
        }}
        rightIcon={<ChevronDown aria-hidden="true" size={16} />}
      >
        {label}
      </Button>
      {isOpen ? (
        <DropdownMenu
          id={menuId}
          labelledBy={triggerId}
          items={items}
          align={align}
          initialFocus={initialFocus}
          onSelect={handleSelect}
        />
      ) : null}
    </div>
  )
}
