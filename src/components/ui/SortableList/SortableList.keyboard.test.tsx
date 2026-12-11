import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { SortableList } from './SortableList'

const ITEMS = ['Alpha', 'Bravo', 'Charlie']

type StatefulListProps = { onChange: (items: string[]) => void }

// Owns the order like a real parent would, so DOM assertions see committed reorders.
function StatefulList({ onChange }: StatefulListProps) {
  const [items, setItems] = useState(ITEMS)
  return (
    <SortableList
      label="Tasks"
      items={items}
      getKey={(item) => item}
      getLabel={(item) => item}
      renderItem={(item) => <span>{item}</span>}
      onReorder={(next) => {
        setItems(next)
        onChange(next)
      }}
    />
  )
}

function renderList() {
  const onChange = vi.fn()
  render(<StatefulList onChange={onChange} />)
  return {
    onChange,
    list: screen.getByRole('list', { name: 'Tasks' }),
    handle: (label: string) =>
      screen.getByRole('button', { name: `Reorder ${label}` }),
  }
}

function rowOrder(list: HTMLElement): string[] {
  return within(list)
    .getAllByRole('listitem')
    .map((row) => row.textContent ?? '')
}

function liveRegion(): HTMLElement {
  const region = document.querySelector<HTMLElement>('[aria-live="assertive"]')
  if (!region) {
    throw new Error('live region not rendered')
  }
  return region
}

describe('SortableList keyboard reordering', () => {
  it('reorders with keyboard and announces', async () => {
    const user = userEvent.setup()
    const { onChange, list, handle } = renderList()

    await user.click(handle('Alpha'))
    await user.keyboard(' ')

    expect(handle('Alpha')).toHaveAttribute('aria-pressed', 'true')
    expect(liveRegion()).toHaveTextContent('Picked up Alpha. Position 1 of 3.')

    await user.keyboard('{ArrowDown}{ArrowDown}')

    expect(rowOrder(list)).toEqual(['Bravo', 'Charlie', 'Alpha'])
    expect(liveRegion()).toHaveTextContent('Alpha moved to position 3 of 3.')
    expect(onChange).not.toHaveBeenCalled()

    await user.keyboard(' ')

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(['Bravo', 'Charlie', 'Alpha'])
    expect(liveRegion()).toHaveTextContent('Alpha dropped.')
    expect(handle('Alpha')).toHaveAttribute('aria-pressed', 'false')
    expect(handle('Alpha')).toHaveFocus()
  })

  it('escape cancels', async () => {
    const user = userEvent.setup()
    const { onChange, list, handle } = renderList()

    await user.click(handle('Alpha'))
    await user.keyboard(' {ArrowDown}')
    expect(rowOrder(list)).toEqual(['Bravo', 'Alpha', 'Charlie'])

    await user.keyboard('{Escape}')

    expect(rowOrder(list)).toEqual(ITEMS)
    expect(onChange).not.toHaveBeenCalled()
    expect(liveRegion()).toHaveTextContent('Reorder cancelled.')
  })

  it('stops at edges', async () => {
    const user = userEvent.setup()
    const { onChange, list, handle } = renderList()

    await user.click(handle('Alpha'))
    await user.keyboard(' {ArrowUp}')

    expect(rowOrder(list)).toEqual(ITEMS)
    expect(liveRegion()).toHaveTextContent('Picked up Alpha. Position 1 of 3.')

    await user.keyboard(' ')
    expect(onChange).not.toHaveBeenCalled()

    await user.click(handle('Charlie'))
    await user.keyboard(' {ArrowDown}')

    expect(rowOrder(list)).toEqual(ITEMS)

    await user.keyboard(' ')
    expect(onChange).not.toHaveBeenCalled()
  })
})
