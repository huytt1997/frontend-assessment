import { useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select } from '@/components/ui/Select'
import type { FilterDefinition } from './types'

export type FilterBarProps = {
  label?: string
  search?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  filters?: readonly FilterDefinition[]
  values?: Readonly<Record<string, string>>
  onFilterChange?: (id: string, value: string) => void
  onReset?: () => void
  actions?: ReactNode
}

const DEFAULT_LABEL = 'Filters'
const DEFAULT_EMPTY_CHOICE = 'All'

// Search and select filters in one labelled search landmark. The search text is
// kept here so the box stays responsive, and onSearchChange receives the debounced
// value. A changed `search` prop updates the text, but the echo of a value the bar
// just reported does not. Reset clears the text and calls onReset; the caller clears
// `search` and the filter values. Stacks on small screens and sits in a row from sm up.
export function FilterBar({
  label = DEFAULT_LABEL,
  search = '',
  onSearchChange,
  searchPlaceholder,
  filters = [],
  values = {},
  onFilterChange,
  onReset,
  actions,
}: FilterBarProps) {
  const [draft, setDraft] = useState(search)
  // The search value the caller is known to hold: the starting value, the last
  // settled value reported, or a reset. A different `search` prop is an outside change.
  const [knownSearch, setKnownSearch] = useState(search)
  if (search !== knownSearch) {
    setKnownSearch(search)
    setDraft(search)
  }
  const hasActiveFilter = filters.some((filter) => Boolean(values[filter.id]))
  const isActive = draft !== '' || hasActiveFilter

  const reportSearch = (value: string) => {
    setKnownSearch(value)
    onSearchChange?.(value)
  }

  const handleReset = () => {
    setDraft('')
    onReset?.()
  }

  return (
    <div
      role="search"
      aria-label={label}
      className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
    >
      <SearchInput
        value={draft}
        onValueChange={setDraft}
        onSearch={reportSearch}
        placeholder={searchPlaceholder}
        className="sm:w-72"
      />
      {filters.map((filter) => (
        <Select
          key={filter.id}
          label={filter.label}
          options={filter.options}
          placeholder={filter.placeholder ?? DEFAULT_EMPTY_CHOICE}
          value={values[filter.id] ?? ''}
          onChange={(event) => onFilterChange?.(filter.id, event.target.value)}
          className="sm:w-48"
        />
      ))}
      {isActive ? (
        <Button variant="ghost" onClick={handleReset}>
          Reset filters
        </Button>
      ) : null}
      {actions ? <div className="sm:ml-auto">{actions}</div> : null}
    </div>
  )
}
