import type { DataTableColumn } from './types'

// Shared sample rows for DataTable tests. Not used by production code.
export type ProjectRow = { id: string; name: string; score: number }

export const projectRows: readonly ProjectRow[] = [
  { id: 'r1', name: 'Beta', score: 2 },
  { id: 'r2', name: 'Alpha', score: 3 },
  { id: 'r3', name: 'Gamma', score: 1 },
]

export const projectColumns: readonly DataTableColumn<ProjectRow>[] = [
  {
    id: 'name',
    header: 'Name',
    cell: (row) => row.name,
    sortValue: (row) => row.name,
  },
  {
    id: 'score',
    header: 'Score',
    cell: (row) => row.score,
    sortValue: (row) => row.score,
    align: 'end',
  },
  { id: 'actions', header: 'Actions', cell: () => 'View' },
]
