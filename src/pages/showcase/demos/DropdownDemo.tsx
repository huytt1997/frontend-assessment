import { useState } from 'react'
import { Dropdown, type DropdownItem } from '@/components/ui/Dropdown'

// Showcase only: a deletable usage example for Dropdown. See docs/components/overlays.md.
export default function DropdownDemo() {
  const [last, setLast] = useState('None yet.')

  const pick = (action: string) => () => {
    setLast(action)
  }

  const items: DropdownItem[] = [
    { id: 'rename', label: 'Rename', onSelect: pick('Rename') },
    {
      id: 'duplicate',
      label: 'Duplicate (unavailable)',
      onSelect: pick('Duplicate'),
      disabled: true,
    },
    { id: 'archive', label: 'Archive', onSelect: pick('Archive') },
    { id: 'delete', label: 'Delete', onSelect: pick('Delete'), tone: 'danger' },
  ]

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Last action: <span className="font-mono">{last}</span>
      </p>
      <Dropdown label="Actions" items={items} />
      <Dropdown
        label="Align end"
        items={items}
        align="end"
        triggerVariant="secondary"
      />
    </div>
  )
}
