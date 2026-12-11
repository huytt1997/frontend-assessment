import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SortableList } from './SortableList'

const ITEMS = ['Alpha', 'Bravo', 'Charlie']

function renderList(onReorder = vi.fn()) {
  render(
    <SortableList
      label="Tasks"
      items={ITEMS}
      getKey={(item) => item}
      getLabel={(item) => item}
      renderItem={(item) => <span>{item}</span>}
      onReorder={onReorder}
    />,
  )
  return { onReorder, list: screen.getByRole('list', { name: 'Tasks' }) }
}

function rowOrder(list: HTMLElement): string[] {
  return within(list)
    .getAllByRole('listitem')
    .map((row) => row.textContent ?? '')
}

describe('SortableList pointer reordering', () => {
  it('reorders with drag events', () => {
    const { onReorder, list } = renderList()
    const [first, , third] = within(list).getAllByRole('listitem')
    const dataTransfer = { setData: vi.fn(), effectAllowed: 'uninitialized' }

    fireEvent.dragStart(first, { dataTransfer })
    fireEvent.dragOver(third, { dataTransfer })
    fireEvent.drop(third, { dataTransfer })

    expect(onReorder).toHaveBeenCalledTimes(1)
    expect(onReorder).toHaveBeenCalledWith(['Bravo', 'Charlie', 'Alpha'])
    expect(rowOrder(list)).toEqual(ITEMS)
  })

  it('does not call onReorder when dropped on its own row', () => {
    const { onReorder, list } = renderList()
    const [first] = within(list).getAllByRole('listitem')

    fireEvent.dragStart(first)
    fireEvent.drop(first)

    expect(onReorder).not.toHaveBeenCalled()
  })
})
