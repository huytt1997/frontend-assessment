import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { VirtualList } from './VirtualList'

const ITEM_COUNT = 10000
const ITEM_HEIGHT = 20
const VIEWPORT_HEIGHT = 100
const OVERSCAN = 2

const items = Array.from(
  { length: ITEM_COUNT },
  (_, index) => `Item ${index + 1}`,
)

function renderList(source: readonly string[] = items) {
  return render(
    <VirtualList
      items={source}
      itemHeight={ITEM_HEIGHT}
      height={VIEWPORT_HEIGHT}
      overscan={OVERSCAN}
      label="Numbers"
      getKey={(item) => item}
      renderItem={(item) => item}
    />,
  )
}

describe('VirtualList', () => {
  it('mounts only the visible window', () => {
    renderList()

    const rows = screen.getAllByRole('listitem')
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.length).toBeLessThan(ITEM_COUNT / 100)
    expect(screen.getByText('Item 1')).toBeInTheDocument()
    expect(screen.queryByText(`Item ${ITEM_COUNT}`)).not.toBeInTheDocument()
  })

  it('updates the mounted window on scroll', () => {
    renderList()
    const list = screen.getByRole('list', { name: 'Numbers' })

    // scrollTop 4000 / itemHeight 20 = index 200; overscan 2 starts at index 198.
    fireEvent.scroll(list, { target: { scrollTop: 4000 } })

    expect(screen.queryByText('Item 1')).not.toBeInTheDocument()
    expect(screen.getByText('Item 201')).toBeInTheDocument()
    expect(screen.getByText('Item 199')).toBeInTheDocument()
  })

  it('exposes set size and position on each row', () => {
    renderList()
    const row = screen.getByText('Item 3').closest('[role="listitem"]')
    expect(row).not.toBeNull()
    expect(row).toHaveAttribute('aria-setsize', String(ITEM_COUNT))
    expect(row).toHaveAttribute('aria-posinset', '3')
  })

  it('is focusable and labelled', () => {
    renderList()
    const list = screen.getByRole('list', { name: 'Numbers' })
    expect(list).toHaveAttribute('tabindex', '0')
  })

  it('renders the default empty state for an empty list', () => {
    renderList([])
    expect(
      screen.getByRole('heading', { name: 'No items' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('renders a custom empty state node', () => {
    render(
      <VirtualList
        items={[]}
        itemHeight={ITEM_HEIGHT}
        height={VIEWPORT_HEIGHT}
        label="Numbers"
        getKey={(item: string) => item}
        renderItem={(item: string) => item}
        emptyState={<p>Nothing here yet</p>}
      />,
    )
    expect(
      within(document.body).getByText('Nothing here yet'),
    ).toBeInTheDocument()
  })
})
