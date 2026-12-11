import { useState } from 'react'
import { EmptyState } from '@/components/ui/EmptyState'
import { FilterBar, type FilterDefinition } from '@/components/ui/FilterBar'

// Showcase only: a deletable usage example for FilterBar. See docs/components/data-table.md.
// The items below are sample data, filtered on the client.
type SampleItem = { id: string; title: string; status: string; owner: string }

const SAMPLE_ITEMS: readonly SampleItem[] = [
  { id: 'i1', title: 'Fix login redirect', status: 'open', owner: 'Mai' },
  { id: 'i2', title: 'Add invoice filter', status: 'closed', owner: 'Quang' },
  { id: 'i3', title: 'Upgrade chart library', status: 'open', owner: 'Ha' },
  { id: 'i4', title: 'Login page copy', status: 'closed', owner: 'Mai' },
  { id: 'i5', title: 'Export audit trail', status: 'open', owner: 'Linh' },
]

const FILTERS: readonly FilterDefinition[] = [
  {
    id: 'status',
    label: 'Status',
    options: [
      { value: 'open', label: 'Open' },
      { value: 'closed', label: 'Closed' },
    ],
  },
  {
    id: 'owner',
    label: 'Owner',
    options: [
      { value: 'Mai', label: 'Mai' },
      { value: 'Quang', label: 'Quang' },
      { value: 'Ha', label: 'Ha' },
      { value: 'Linh', label: 'Linh' },
    ],
  },
]

// Case-insensitive title match, plus exact matches for any filter that has a value.
function filterItems(
  search: string,
  values: Readonly<Record<string, string>>,
): readonly SampleItem[] {
  const needle = search.trim().toLowerCase()
  return SAMPLE_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(needle) &&
      (!values.status || item.status === values.status) &&
      (!values.owner || item.owner === values.owner),
  )
}

export default function FilterBarDemo() {
  const [search, setSearch] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})
  const visible = filterItems(search, values)

  return (
    <div className="flex flex-col gap-6">
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search items"
        filters={FILTERS}
        values={values}
        onFilterChange={(id, value) =>
          setValues((current) => ({ ...current, [id]: value }))
        }
        onReset={() => {
          setSearch('')
          setValues({})
        }}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Showing {visible.length} of {SAMPLE_ITEMS.length} items
      </p>
      {visible.length === 0 ? (
        <EmptyState title="No matching items" />
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((item) => (
            <li
              key={item.id}
              className="rounded-md border border-border bg-surface p-3 text-sm"
            >
              {item.title}
              <span className="text-muted-foreground">
                {' '}
                · {item.status} · {item.owner}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
