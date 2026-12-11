# Data table and filter bar

Two data-list components under `src/components/ui/<Name>/`: `DataTable` (a generic, sortable table with loading, error and empty states) and `FilterBar` (a search box, select filters and a reset button for list pages). Each folder has its component, its tests and an `index.ts` with named exports. Import from the folder, for example `import { DataTable } from '@/components/ui/DataTable'`.

The showcase demos `src/pages/showcase/demos/DataTableDemo.tsx` and `FilterBarDemo.tsx` are deletable examples. Their rows are sample data, not an API.

## DataTable

A semantic `<table>` inside a labelled scroll region. Each column is declared once and the table renders it for every row.

```tsx
type Project = { id: string; name: string; budget: number }

const columns: readonly DataTableColumn<Project>[] = [
  { id: 'name', header: 'Project', cell: (row) => row.name, sortValue: (row) => row.name },
  { id: 'budget', header: 'Budget', cell: (row) => formatCurrency(row.budget), sortValue: (row) => row.budget, align: 'end' },
]

<DataTable caption="Projects" columns={columns} data={projects} getRowId={(row) => row.id} />
```

| Prop              | Type                                | Default      | Notes                                                                                      |
| ----------------- | ----------------------------------- | ------------ | ------------------------------------------------------------------------------------------ |
| `caption`         | `string`                            | required     | The table caption. It names the table and the scroll region.                               |
| `hideCaption`     | `boolean`                           | `false`      | Keeps the caption for assistive technology and hides it visually.                          |
| `columns`         | `readonly DataTableColumn<T>[]`     | required     | See the column type below.                                                                 |
| `data`            | `readonly T[]`                      | required     | Never mutated. Sorting returns a new array.                                                |
| `getRowId`        | `(row: T) => string`                | required     | Stable row key. Rows are never keyed by index, so row state follows its row after a sort.  |
| `loading`         | `boolean`                           | `false`      | Shows skeleton rows and sets `aria-busy="true"` on the table.                              |
| `loadingRowCount` | `number`                            | `5`          | How many skeleton rows to show while loading.                                              |
| `error`           | `string \| null`                    | `null`       | Shows an `ErrorState` row that spans every column. Only a message string is accepted.      |
| `onRetry`         | `() => void`                        | none         | Adds a "Try again" button to the error state.                                              |
| `emptyState`      | `ReactNode`                         | "No results" | Replaces the default empty state when there are no rows.                                   |
| `defaultSort`     | `SortState`                         | none         | Starts sorted, for an uncontrolled table.                                                  |
| `sort`            | `SortState \| null`                 | none         | Controlled sort. `null` means unsorted. When given, rows are shown in the order passed in. |
| `onSortChange`    | `(sort: SortState \| null) => void` | none         | Called with the next sort state when a sortable header is activated.                       |

`DataTableColumn<T>` is `{ id, header, cell(row), sortValue?(row), align?: 'start' | 'end', className? }`. A column with `sortValue` gets a sort button in its header. Other headers are plain text.

### Sorting

- A sortable header is a `<button>` inside its `<th>`. Clicking it, or pressing Enter or Space on it, cycles asc, then desc, then asc again on the same column. A different column starts at asc.
- The `<th>` carries `aria-sort` with `ascending`, `descending` or `none`. Each direction has its own icon, so the state is not conveyed by colour alone.
- **Uncontrolled** (no `sort` prop): the table sorts `data` itself with `sortBy` from `@/lib/data`. Use this for small, fully loaded lists.
- **Controlled** (`sort` given): the table does not reorder. It calls `onSortChange` and shows `data` in the order passed. Use this when the caller sorts on a server or sorts the full list before paging.

### States

| State   | What renders                                                                                                  |
| ------- | ------------------------------------------------------------------------------------------------------------- |
| Loading | Skeleton rows, one cell per column, and `aria-busy="true"`. Headers stay visible.                             |
| Error   | One row spanning every column with an `ErrorState` (`role="alert"`) and the retry button if `onRetry` is set. |
| Empty   | One row spanning every column with `emptyState`, or the default "No results" `EmptyState`.                    |
| Rows    | One row per item, keyed by `getRowId`.                                                                        |

When more than one applies, the first that matches wins: loading, then error, then empty, then rows. A retry that is in flight therefore hides the earlier error. With no columns, the state rows still span one cell, so the layout does not collapse.

### Accessibility

- The caption names the table. The scroll region is named by the same caption (`aria-labelledby`).
- The scroll region (`role="region"`, `tabIndex={0}`) is focusable, so keyboard users can scroll a wide table on small screens.
- **Documented lint exception.** `jsx-a11y/no-noninteractive-tabindex` flags the focusable region in `DataTable.tsx`. The rule does not model a scrollable region, and WCAG 2.1.1 requires one to be keyboard reachable. The one `eslint-disable-next-line` for that rule sits on that element, with the reason in a comment. Do not add more disables for this rule.

## FilterBar

A `role="search"` landmark (named by `label`, default "Filters") holding a `SearchInput`, one `Select` per filter, a "Reset filters" button and an optional `actions` slot. It stacks on small screens and sits in a row from the `sm` breakpoint up.

```tsx
<FilterBar
  search={search}
  onSearchChange={setSearch}
  filters={[{ id: 'status', label: 'Status', options: statusOptions }]}
  values={{ status }}
  onFilterChange={(id, value) => setStatus(value)}
  onReset={() => {
    setSearch('')
    setStatus('')
  }}
/>
```

| Prop                | Type                                  | Default   | Notes                                                                                                                            |
| ------------------- | ------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `label`             | `string`                              | "Filters" | The accessible name of the search landmark.                                                                                      |
| `search`            | `string`                              | `""`      | The search text. A changed value updates the text box; an echo of a value the bar just reported does not. Reset clears the text. |
| `onSearchChange`    | `(value: string) => void`             | none      | Called once per settled value, 300 ms after typing stops.                                                                        |
| `searchPlaceholder` | `string`                              | none      | Placeholder of the search box.                                                                                                   |
| `filters`           | `readonly FilterDefinition[]`         | `[]`      | `FilterDefinition` is `{ id, label, options, placeholder? }`. `placeholder` defaults to "All".                                   |
| `values`            | `Readonly<Record<string, string>>`    | `{}`      | Current value of each filter, keyed by filter `id`. An empty string means no filter.                                             |
| `onFilterChange`    | `(id: string, value: string) => void` | none      | Called when a select changes.                                                                                                    |
| `onReset`           | `() => void`                          | none      | Called by "Reset filters". The bar clears its own search text first.                                                             |
| `actions`           | `ReactNode`                           | none      | Extra controls, placed at the end of the bar.                                                                                    |

### Behaviour and limits

- The "Reset filters" button shows only when the search text or any filter value is non-empty.
- Reset clears the search text at once, so the debounced search cannot fire with the old text afterwards. Reset then calls `onReset`. The caller clears its own `search` and `values` state.
- The bar keeps the typed text in its own state so the box stays responsive. It reports the settled value through `onSearchChange`. Pass that value back as `search` to keep the two in step. A `search` value that differs from the last one the bar reported updates the text box.
- Filter values are fully controlled through `values` and `onFilterChange`.

## Server-side sorting and filtering recipe

The components stay presentational. For server data, keep the sort and filter state in the page, put them in the TanStack Query key, and pass them down. The sketch below follows the pattern in `src/api/demo/useDemoUsers.ts`. It is not part of the code base.

```tsx
const [sort, setSort] = useState<SortState | null>({ columnId: 'name', direction: 'asc' })
const [search, setSearch] = useState('')
const [status, setStatus] = useState('')

// The query key holds every input that changes the result, so each combination caches separately.
const query = useQuery({
  queryKey: ['projects', { sort, search, status }],
  queryFn: ({ signal }) => fetchProjects({ sort, search, status }, signal),
})

<FilterBar search={search} onSearchChange={setSearch} filters={statusFilters} values={{ status }}
  onFilterChange={(_id, value) => setStatus(value)} onReset={() => { setSearch(''); setStatus('') }} />
<DataTable caption="Projects" columns={columns} data={query.data ?? []} getRowId={(row) => row.id}
  sort={sort} onSortChange={setSort} loading={query.isPending} error={query.error ? 'Could not load projects.' : null}
  onRetry={() => void query.refetch()} />
```

`fetchProjects` must validate the response at the boundary (Zod, as in `src/api/demo/types.ts`) and pass the sort and filter values as query parameters. Keep the error message generic: `DataTable` accepts only a string, so raw error objects never reach the UI.
