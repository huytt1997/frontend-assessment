import { useState } from 'react'
import { Checkbox } from '@/components/ui/Checkbox'
import {
  DataTable,
  type DataTableColumn,
  type SortState,
} from '@/components/ui/DataTable'
import { Pagination } from '@/components/ui/Pagination'
import { type SortValue, sortBy } from '@/lib/data'
import { formatCurrency } from '@/lib/format'

// Showcase only: a deletable usage example for DataTable. See docs/components/data-table.md.
// The rows below are sample data, not a real API. Sorting is controlled here, so the
// demo sorts the full list itself and then shows one page of it.
type SampleRow = { id: string; name: string; owner: string; budget: number }

const SAMPLE_ROWS: readonly SampleRow[] = [
  { id: 's1', name: 'Harbour redesign', owner: 'Mai', budget: 42000 },
  { id: 's2', name: 'Onboarding emails', owner: 'Quang', budget: 8500 },
  { id: 's3', name: 'Billing export', owner: 'Ha', budget: 19000 },
  { id: 's4', name: 'Search index', owner: 'Linh', budget: 27500 },
  { id: 's5', name: 'Mobile nav', owner: 'Minh', budget: 13000 },
  { id: 's6', name: 'Audit log', owner: 'Tuan', budget: 31000 },
  { id: 's7', name: 'Status page', owner: 'Anh', budget: 5200 },
  { id: 's8', name: 'Data import', owner: 'Hoa', budget: 22400 },
]

const PAGE_SIZE = 3
const ERROR_MESSAGE = 'Could not load the sample projects.'

const sortValues: Record<string, (row: SampleRow) => SortValue> = {
  name: (row) => row.name,
  owner: (row) => row.owner,
  budget: (row) => row.budget,
}

const columns: readonly DataTableColumn<SampleRow>[] = [
  {
    id: 'name',
    header: 'Project',
    cell: (row) => row.name,
    sortValue: sortValues.name,
  },
  {
    id: 'owner',
    header: 'Owner',
    cell: (row) => row.owner,
    sortValue: sortValues.owner,
  },
  {
    id: 'budget',
    header: 'Budget',
    cell: (row) => formatCurrency(row.budget),
    sortValue: sortValues.budget,
    align: 'end',
  },
]

// Sorts the sample list for the active column. Unknown columns keep the list as is.
function sortSample(sort: SortState | null): readonly SampleRow[] {
  const getValue = sort ? sortValues[sort.columnId] : undefined
  if (!sort || !getValue) return SAMPLE_ROWS
  return sortBy(SAMPLE_ROWS, getValue, sort.direction)
}

export default function DataTableDemo() {
  const [sort, setSort] = useState<SortState | null>({
    columnId: 'name',
    direction: 'asc',
  })
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [empty, setEmpty] = useState(false)

  const sorted = empty ? [] : sortSample(sort)
  const pageCount = Math.ceil(sorted.length / PAGE_SIZE)
  const pageRows = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-lg font-semibold">Table states</legend>
        <Checkbox
          label="Loading"
          checked={loading}
          onChange={(event) => setLoading(event.target.checked)}
        />
        <Checkbox
          label="Error"
          checked={failed}
          onChange={(event) => setFailed(event.target.checked)}
        />
        <Checkbox
          label="Empty"
          checked={empty}
          onChange={(event) => setEmpty(event.target.checked)}
        />
      </fieldset>
      <DataTable
        caption="Sample projects"
        columns={columns}
        data={pageRows}
        getRowId={(row) => row.id}
        sort={sort}
        onSortChange={(next) => {
          setSort(next)
          setPage(1)
        }}
        loading={loading}
        error={failed ? ERROR_MESSAGE : null}
        onRetry={() => setFailed(false)}
      />
      <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
    </div>
  )
}
