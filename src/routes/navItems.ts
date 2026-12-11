import { paths } from './paths'

export type NavItem = {
  label: string
  to: string
  // Home matches only "/", otherwise it would be active on every page.
  end?: boolean
}

export const navItems: readonly NavItem[] = [
  { label: 'Home', to: paths.home, end: true },
  { label: 'Components', to: paths.components },
  { label: 'Data example', to: paths.dataExample },
  { label: 'Form example', to: paths.formExample },
]
