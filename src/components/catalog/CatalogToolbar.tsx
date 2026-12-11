import { SearchInput } from '@/components/ui/SearchInput'

export type CatalogToolbarProps = {
  query: string
  summary: string
  onSearch: (value: string) => void
}

// Search by name (debounced, in ?q=) and the one-line summary above the grid.
export function CatalogToolbar({
  query,
  summary,
  onSearch,
}: CatalogToolbarProps) {
  return (
    <div className="flex flex-col gap-2">
      <SearchInput
        label="Search products by name"
        placeholder="Search by name"
        defaultValue={query}
        onSearch={onSearch}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {summary}
      </p>
    </div>
  )
}
