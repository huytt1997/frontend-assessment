import { NavLink } from 'react-router'
import { navItems } from '@/routes/navItems'

// NavLink sets aria-current="page" on the active link. Below md, MobileNav takes over.
export function MainNav() {
  return (
    <nav aria-label="Main" className="hidden md:block">
      <ul className="flex flex-wrap gap-4">
        {navItems.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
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
  )
}
