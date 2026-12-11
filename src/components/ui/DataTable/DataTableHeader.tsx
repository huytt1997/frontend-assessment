import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { SortDirection } from '@/lib/data'
import { alignClasses } from './dataTableStyles'
import type { DataTableColumn, SortState } from './types'

export type DataTableHeaderProps<T> = {
  columns: readonly DataTableColumn<T>[]
  sort: SortState | null
  onSort: (columnId: string) => void
}

const ariaSortByDirection = {
  asc: 'ascending',
  desc: 'descending',
} as const satisfies Record<SortDirection, string>

const ICON_CLASSES = 'size-4'

// Each sort direction has its own icon, so the state is not conveyed by colour alone.
function SortIcon({ direction }: { direction: SortDirection | null }) {
  if (direction === 'asc') {
    return <ArrowUp aria-hidden="true" className={ICON_CLASSES} />
  }
  if (direction === 'desc') {
    return <ArrowDown aria-hidden="true" className={ICON_CLASSES} />
  }
  return <ArrowUpDown aria-hidden="true" className={ICON_CLASSES} />
}

// Sortable columns get a button and aria-sort; other headers are static text.
export function DataTableHeader<T>({
  columns,
  sort,
  onSort,
}: DataTableHeaderProps<T>) {
  return (
    <thead>
      <tr className="border-b border-border bg-muted">
        {columns.map((column) => {
          const sortable = column.sortValue !== undefined
          const activeDirection =
            sort?.columnId === column.id ? sort.direction : null
          return (
            <th
              key={column.id}
              scope="col"
              aria-sort={
                sortable
                  ? activeDirection
                    ? ariaSortByDirection[activeDirection]
                    : 'none'
                  : undefined
              }
              className={cn(
                'px-3 py-2 font-semibold text-foreground',
                alignClasses[column.align ?? 'start'],
                column.className,
              )}
            >
              {sortable ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSort(column.id)}
                  rightIcon={<SortIcon direction={activeDirection} />}
                >
                  {column.header}
                </Button>
              ) : (
                column.header
              )}
            </th>
          )
        })}
      </tr>
    </thead>
  )
}
