import { paths } from './paths'

export type NavItem = {
  label: string
  to: string
  // Catalog matches only "/", otherwise it would be active on every page.
  end?: boolean
}

export const navItems: readonly NavItem[] = [
  { label: 'Catalog', to: paths.catalog, end: true },
  { label: 'Jobs', to: paths.jobs },
]
