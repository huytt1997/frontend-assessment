import type { ReactNode } from 'react'
import type { SortDirection, SortValue } from '@/lib/data'

export type DataTableAlign = 'start' | 'end'

export type DataTableColumn<T> = {
  id: string
  header: ReactNode
  cell: (row: T) => ReactNode
  // Present only on sortable columns. Returns the value rows are ordered by.
  sortValue?: (row: T) => SortValue
  align?: DataTableAlign
  className?: string
}

export type SortState = { columnId: string; direction: SortDirection }
