import type { TabItem } from './types'

// Shared test fixture: three tabs, the last one disabled.
export function buildTabItems(): TabItem[] {
  return [
    { value: 'overview', label: 'Overview', content: <p>Overview content</p> },
    { value: 'activity', label: 'Activity', content: <p>Activity content</p> },
    {
      value: 'settings',
      label: 'Settings',
      content: <p>Settings content</p>,
      disabled: true,
    },
  ]
}
