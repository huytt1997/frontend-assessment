import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DataTable } from './DataTable'
import { projectColumns, projectRows } from './dataTableFixtures'

// Column text of every body row, in display order.
function bodyNames(table: HTMLElement): string[] {
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent ?? '')
}

describe('DataTable sorting', () => {
  it('cycles sort direction with aria-sort', async () => {
    const user = userEvent.setup()
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
      />,
    )
    const table = screen.getByRole('table', { name: 'Projects' })
    const nameHeader = screen.getByRole('columnheader', { name: 'Name' })
    const sortButton = within(nameHeader).getByRole('button', { name: 'Name' })

    expect(nameHeader).toHaveAttribute('aria-sort', 'none')

    await user.click(sortButton)
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(bodyNames(table)).toEqual(['Alpha', 'Beta', 'Gamma'])

    await user.click(sortButton)
    expect(nameHeader).toHaveAttribute('aria-sort', 'descending')
    expect(bodyNames(table)).toEqual(['Gamma', 'Beta', 'Alpha'])

    await user.click(sortButton)
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(bodyNames(table)).toEqual(['Alpha', 'Beta', 'Gamma'])
  })

  it('sorts when Enter is pressed on a sortable header', async () => {
    const user = userEvent.setup()
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
      />,
    )

    const sortButton = screen.getByRole('button', { name: 'Name' })
    sortButton.focus()
    expect(sortButton).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
  })

  it('non sortable headers are static', () => {
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
      />,
    )

    const actionsHeader = screen.getByRole('columnheader', { name: 'Actions' })
    expect(within(actionsHeader).queryByRole('button')).toBeNull()
    expect(actionsHeader).not.toHaveAttribute('aria-sort')
  })

  it('controlled sort delegates to onSortChange without reordering rows', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    render(
      <DataTable
        caption="Projects"
        columns={projectColumns}
        data={projectRows}
        getRowId={(row) => row.id}
        sort={{ columnId: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
      />,
    )
    const table = screen.getByRole('table', { name: 'Projects' })

    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    // The caller's order is shown as given: the component does not sort it.
    expect(bodyNames(table)).toEqual(['Beta', 'Alpha', 'Gamma'])

    await user.click(screen.getByRole('button', { name: 'Name' }))
    expect(onSortChange).toHaveBeenLastCalledWith({
      columnId: 'name',
      direction: 'desc',
    })
    expect(bodyNames(table)).toEqual(['Beta', 'Alpha', 'Gamma'])

    await user.click(screen.getByRole('button', { name: 'Score' }))
    expect(onSortChange).toHaveBeenLastCalledWith({
      columnId: 'score',
      direction: 'asc',
    })
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
  })
})
