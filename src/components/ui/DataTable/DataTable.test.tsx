import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DataTable } from './DataTable'
import { projectColumns, projectRows } from './dataTableFixtures'

describe('DataTable', () => {
  it('renders caption headers and rows', () => {
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
      />,
    )

    const table = screen.getByRole('table', { name: 'Projects' })
    const headers = within(table).getAllByRole('columnheader')
    expect(headers.map((header) => header.textContent)).toEqual([
      'Name',
      'Score',
      'Actions',
    ])

    const bodyRows = within(table).getAllByRole('row').slice(1)
    expect(bodyRows).toHaveLength(projectRows.length)
    expect(
      bodyRows.map((row) => within(row).getAllByRole('cell')[0].textContent),
    ).toEqual(['Beta', 'Alpha', 'Gamma'])
  })

  it('wraps the table in a keyboard focusable scroll region named by the caption', () => {
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
      />,
    )

    const region = screen.getByRole('region', { name: 'Projects' })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(within(region).getByRole('table')).toBeInTheDocument()
  })

  it('keeps the caption visually hidden when hideCaption is set', () => {
    render(
      <DataTable
        caption="Projects"
        hideCaption
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
      />,
    )

    const table = screen.getByRole('table', { name: 'Projects' })
    expect(table.querySelector('caption')).toHaveClass('sr-only')
  })
})
