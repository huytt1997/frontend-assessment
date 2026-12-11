import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DataTable } from './DataTable'
import {
  type ProjectRow,
  projectColumns,
  projectRows,
} from './dataTableFixtures'

const DEFAULT_LOADING_ROWS = 5
const noRows: readonly ProjectRow[] = []

describe('DataTable states', () => {
  it('loading', () => {
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
        loading
        loadingRowCount={3}
      />,
    )

    const table = screen.getByRole('table', { name: 'Projects' })
    expect(table).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText('Alpha')).toBeNull()

    const skeletonRows = within(table).getAllByRole('row').slice(1)
    expect(skeletonRows).toHaveLength(3)
    skeletonRows.forEach((row) => {
      expect(within(row).getAllByRole('cell')).toHaveLength(
        projectColumns.length,
      )
    })
  })

  it('loading uses the default row count and keeps one visible cell with no columns', () => {
    const { unmount } = render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={noRows}
        getRowId={(row) => row.id}
        loading
      />,
    )
    expect(
      within(screen.getByRole('table')).getAllByRole('row').slice(1),
    ).toHaveLength(DEFAULT_LOADING_ROWS)
    unmount()

    render(
      <DataTable
        caption="Empty columns"
        columns={[]}
        data={noRows}
        getRowId={(row) => row.id}
        loading
      />,
    )
    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    rows.forEach((row) => {
      expect(within(row).getAllByRole('cell')).toHaveLength(1)
    })
  })

  it('error with retry', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
        error="Could not load projects"
        onRetry={onRetry}
      />,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Could not load projects')
    expect(screen.queryByText('Alpha')).toBeNull()

    await user.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('loading replaces an earlier error while a retry is in flight', () => {
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={noRows}
        getRowId={(row) => row.id}
        error="Could not load projects"
        loading
      />,
    )

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true')
  })

  it('default and custom empty', () => {
    const { unmount } = render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={noRows}
        getRowId={(row) => row.id}
      />,
    )
    expect(screen.getByRole('heading', { name: 'No results' })).toBeVisible()
    unmount()

    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={noRows}
        getRowId={(row) => row.id}
        emptyState={<p>No projects yet</p>}
      />,
    )
    expect(screen.getByText('No projects yet')).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'No results' })).toBeNull()
  })
})
