import { Breadcrumb, type BreadcrumbItem } from '@/components/ui/Breadcrumb'

// Showcase only: a deletable usage example for Breadcrumb. See docs/components/navigation.md.
const ITEMS: BreadcrumbItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Showcase', to: '/showcase' },
  { label: 'Breadcrumb' },
]

export default function BreadcrumbDemo() {
  return <Breadcrumb items={ITEMS} />
}
