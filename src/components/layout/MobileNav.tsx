import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useDisclosure } from '@/hooks/useDisclosure'
import { useOnKeyPress } from '@/hooks/useOnKeyPress'
import { navItems } from '@/routes/navItems'
import { MOBILE_NAV_ID } from './layoutIds'

const ESCAPE_KEY = 'Escape'

// A Modal rendered above the panel marks itself aria-modal; its Escape is not ours.
function isModalOpen(): boolean {
  return document.querySelector('[aria-modal="true"]') !== null
}

// Below md the inline MainNav is hidden and this disclosure takes its place.
// It is a disclosure, not a modal: it neither traps focus nor locks scrolling,
// so Tab can leave the open panel and the page stays reachable.
export function MobileNav() {
  const { isOpen, close, toggle } = useDisclosure()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()

  useOnKeyPress(
    ESCAPE_KEY,
    (event) => {
      // An Escape another handler already took, or one a Modal above the panel
      // owns, must not also close the panel.
      if (event.defaultPrevented || isModalOpen()) return
      close()
      toggleRef.current?.focus()
    },
    { enabled: isOpen },
  )

  // Browser back and forward change the pathname without a link click, so the
  // panel closes on every route change, not only when a link is selected.
  useEffect(() => {
    close()
  }, [pathname, close])

  // Returns two siblings, not a wrapper: the header is a flex-wrap row, so the
  // button sits beside the app name and the panel can take a full row below.
  return (
    <>
      <Button
        ref={toggleRef}
        variant="outline"
        size="sm"
        className="md:hidden"
        aria-expanded={isOpen}
        aria-controls={MOBILE_NAV_ID}
        onClick={toggle}
        leftIcon={
          isOpen ? (
            <X aria-hidden="true" size={16} />
          ) : (
            <Menu aria-hidden="true" size={16} />
          )
        }
      >
        Menu
      </Button>
      <nav
        id={MOBILE_NAV_ID}
        aria-label="Mobile"
        hidden={!isOpen}
        className="order-last w-full basis-full border-t border-border pt-4 md:hidden"
      >
        <ul className="flex flex-col gap-3">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={close}
                className={({ isActive }) =>
                  isActive
                    ? 'font-semibold text-primary underline'
                    : 'text-muted-foreground hover:text-foreground'
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
