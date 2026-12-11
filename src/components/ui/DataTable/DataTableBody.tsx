import type { ReactNode } from 'react'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/cn'
import { alignClasses, cellClasses } from './dataTableStyles'
import type { DataTableColumn } from './types'

export type DataTableBodyProps<T> = {
  columns: readonly DataTableColumn<T>[]
  rows: readonly T[]
  getRowId: (row: T) => string
  loading: boolean
  loadingRowCount: number
  error: string | null
  onRetry?: () => void
  emptyState?: ReactNode
}

const DEFAULT_EMPTY_TITLE = 'No results'

// Body states, in priority order: loading (a retry in flight hides a stale error),
// then error, then empty, then rows. Each non-row state spans every column;
// with no columns it still spans one, so the layout does not collapse.
export function DataTableBody<T>({
  columns,
  rows,
  getRowId,
  loading,
  loadingRowCount,
  error,
  onRetry,
  emptyState,
}: DataTableBodyProps<T>) {
  const spanCount = Math.max(columns.length, 1)

  if (loading) {
    return (
      <tbody>
        {Array.from({ length: loadingRowCount }, (_, rowIndex) => (
          <tr key={rowIndex} className="border-b border-border">
            {Array.from({ length: spanCount }, (_cell, cellIndex) => (
              <td key={cellIndex} className={cellClasses}>
                <Skeleton shape="text" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    )
  }

  if (error) {
    return (
      <tbody>
        <tr>
          <td colSpan={spanCount} className={cellClasses}>
            <ErrorState message={error} onRetry={onRetry} />
          </td>
        </tr>
      </tbody>
    )
  }

  if (rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={spanCount} className={cellClasses}>
            {emptyState ?? <EmptyState title={DEFAULT_EMPTY_TITLE} />}
          </td>
        </tr>
      </tbody>
    )
  }

  return (
    <tbody>
      {rows.map((row) => (
        <tr
          key={getRowId(row)}
          className="border-b border-border last:border-b-0"
        >
          {columns.map((column) => (
            <td
              key={column.id}
              className={cn(
                cellClasses,
                alignClasses[column.align ?? 'start'],
                column.className,
              )}
            >
              {column.cell(row)}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  )
}
