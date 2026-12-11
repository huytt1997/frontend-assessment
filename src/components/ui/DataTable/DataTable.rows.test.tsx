import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { DataTable } from './DataTable'
import type { DataTableColumn } from './types'
import {
  projectColumns,
  projectRows,
  type ProjectRow,
} from './dataTableFixtures'

// Column text of every body row, in display order.
function bodyNames(table: HTMLElement): string[] {
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent ?? '')
}

describe('DataTable row identity and data', () => {
  it('does not mutate the caller data when sorting', async () => {
    const user = userEvent.setup()
    const frozenRows = Object.freeze([...projectRows])
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={frozenRows}
        getRowId={(row) => row.id}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Name' }))

    expect(bodyNames(screen.getByRole('table'))).toEqual([
      'Alpha',
      'Beta',
      'Gamma',
    ])
    expect(frozenRows.map((row) => row.name)).toEqual([
      'Beta',
      'Alpha',
      'Gamma',
    ])
  })

  it('keeps row state with its row after sorting', async () => {
    const user = userEvent.setup()
    const noteColumns: readonly DataTableColumn<ProjectRow>[] = [
      projectColumns[0],
      {
        id: 'note',
        header: 'Note',
        cell: (row) => (
          <input aria-label={`Note for ${row.name}`} defaultValue="" />
        ),
      },
    ]
    render(
      <DataTable
        caption="Projects"
        columns={noteColumns}
        data={projectRows}
        getRowId={(row) => row.id}
      />,
    )

    await user.type(screen.getByRole('textbox', { name: 'Note for Beta' }), 'x')
    await user.click(screen.getByRole('button', { name: 'Name' }))

    expect(screen.getByRole('textbox', { name: 'Note for Beta' })).toHaveValue(
      'x',
    )
    expect(screen.getByRole('textbox', { name: 'Note for Alpha' })).toHaveValue(
      '',
    )
  })
})
