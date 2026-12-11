import { useState } from 'react'
import { sortBy } from '@/lib/data'
import type { DataTableColumn, SortState } from './types'

type UseTableSortOptions = {
  defaultSort?: SortState
  sort?: SortState | null
  onSortChange?: (sort: SortState | null) => void
}

// Asc, then desc, then asc again on the same column. A new column starts asc.
function nextSort(current: SortState | null, columnId: string): SortState {
  if (current?.columnId !== columnId) return { columnId, direction: 'asc' }
  return {
    columnId,
    direction: current.direction === 'asc' ? 'desc' : 'asc',
  }
}

// Uncontrolled when `sort` is undefined (state lives here). Controlled when a
// value is given (`null` means unsorted): the caller owns the state and sorts.
export function useTableSort({
  defaultSort,
  sort,
  onSortChange,
}: UseTableSortOptions) {
  const [internal, setInternal] = useState<SortState | null>(
    defaultSort ?? null,
  )
  const isControlled = sort !== undefined
  const current = isControlled ? sort : internal

  const toggle = (columnId: string) => {
    const next = nextSort(current, columnId)
    if (!isControlled) setInternal(next)
    onSortChange?.(next)
  }

  return { current, isControlled, toggle }
}

// Non-mutating: returns the input unchanged when no sortable column is active.
export function sortRows<T>(
  data: readonly T[],
  columns: readonly DataTableColumn<T>[],
  sort: SortState | null,
): readonly T[] {
  if (!sort) return data
  const getValue = columns.find(
    (column) => column.id === sort.columnId,
  )?.sortValue
  if (!getValue) return data
  return sortBy(data, getValue, sort.direction)
}
