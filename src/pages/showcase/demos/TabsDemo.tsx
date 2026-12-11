import { Tabs, type TabItem } from '@/components/ui/Tabs'

// Showcase only: a deletable usage example for Tabs. See docs/components/navigation.md.
const ITEMS: TabItem[] = [
  {
    value: 'overview',
    label: 'Overview',
    content: <p className="text-sm">Summary of the project status.</p>,
  },
  {
    value: 'activity',
    label: 'Activity',
    content: <p className="text-sm">Recent changes appear here.</p>,
  },
  {
    value: 'archived',
    label: 'Archived (unavailable)',
    content: <p className="text-sm">Archived items.</p>,
    disabled: true,
  },
]

export default function TabsDemo() {
  return <Tabs label="Project sections" items={ITEMS} defaultValue="overview" />
}
