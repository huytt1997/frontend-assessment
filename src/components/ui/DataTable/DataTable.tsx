import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { DataTableBody } from './DataTableBody'
import { DataTableHeader } from './DataTableHeader'
import type { DataTableColumn, SortState } from './types'
import { sortRows, useTableSort } from './useTableSort'

export type DataTableProps<T> = {
  caption: string
  hideCaption?: boolean
  columns: readonly DataTableColumn<T>[]
  data: readonly T[]
  getRowId: (row: T) => string
  loading?: boolean
  loadingRowCount?: number
  error?: string | null
  onRetry?: () => void
  emptyState?: ReactNode
  defaultSort?: SortState
  sort?: SortState | null
  onSortChange?: (sort: SortState | null) => void
}

const DEFAULT_LOADING_ROW_COUNT = 5

// Semantic table with a labelled, keyboard-scrollable region for wide content.
// Uncontrolled sorting orders rows client-side. Controlled sorting (`sort` given)
// shows `data` as passed, so the caller can sort on the server.
export function DataTable<T>({
  caption,
  hideCaption = false,
  columns,
  data,
  getRowId,
  loading = false,
  loadingRowCount = DEFAULT_LOADING_ROW_COUNT,
  error = null,
  onRetry,
  emptyState,
  defaultSort,
  sort,
  onSortChange,
}: DataTableProps<T>) {
  const captionId = useId()
  const { current, isControlled, toggle } = useTableSort({
    defaultSort,
    sort,
    onSortChange,
  })
  const rows = isControlled ? data : sortRows(data, columns, current)

  return (
    <div
      role="region"
      // A scrollable region must be reachable by keyboard (WCAG 2.1.1), so it
      // takes focus. This is the reviewed exception to no-noninteractive-tabindex.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-labelledby={captionId}
      className="overflow-x-auto rounded-md border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <table
        aria-busy={loading || undefined}
        className="w-full border-collapse text-sm"
      >
        <caption
          id={captionId}
          className={cn(
            'p-3 text-left text-base font-semibold text-foreground',
            hideCaption ? 'sr-only' : undefined,
          )}
        >
          {caption}
        </caption>
        <DataTableHeader columns={columns} sort={current} onSort={toggle} />
        <DataTableBody
          columns={columns}
          rows={rows}
          getRowId={getRowId}
          loading={loading}
          loadingRowCount={loadingRowCount}
          error={error}
          onRetry={onRetry}
          emptyState={emptyState}
        />
      </table>
    </div>
  )
}
