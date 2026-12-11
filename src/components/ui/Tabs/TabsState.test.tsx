import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Tabs } from './Tabs'
import { buildTabItems } from './tabsFixtures'
import type { TabItem } from './types'

describe('Tabs state', () => {
  it('supports controlled and uncontrolled', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <Tabs
        label="Account sections"
        items={buildTabItems()}
        defaultValue="activity"
      />,
    )
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Activity content')
    unmount()

    const onValueChange = vi.fn()
    const { rerender } = render(
      <Tabs
        label="Account sections"
        items={buildTabItems()}
        value="overview"
        onValueChange={onValueChange}
      />,
    )
    await user.click(screen.getByRole('tab', { name: 'Activity' }))
    expect(onValueChange).toHaveBeenCalledWith('activity')
    // Controlled: the parent did not update value, so the panel stays put.
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Overview content')

    rerender(
      <Tabs
        label="Account sections"
        items={buildTabItems()}
        value="activity"
        onValueChange={onValueChange}
      />,
    )
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Activity content')
  })

  it('updates the panel through a parent that owns the value', async () => {
    const user = userEvent.setup()
    function Owner() {
      const [value, setValue] = useState('overview')
      return (
        <Tabs
          label="Account sections"
          items={buildTabItems()}
          value={value}
          onValueChange={setValue}
        />
      )
    }
    render(<Owner />)
    await user.click(screen.getByRole('tab', { name: 'Activity' }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Activity content')
  })

  it('defaults to the first enabled tab', () => {
    const items: TabItem[] = [
      { value: 'a', label: 'First', content: 'A', disabled: true },
      { value: 'b', label: 'Second', content: 'B' },
      { value: 'c', label: 'Third', content: 'C' },
    ]
    render(<Tabs label="Ordering" items={items} />)
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tabpanel')).toHaveTextContent('B')
  })

  it('falls back to the first enabled tab when the selected item is removed', () => {
    const { rerender } = render(
      <Tabs
        label="Account sections"
        items={buildTabItems()}
        defaultValue="activity"
      />,
    )
    rerender(
      <Tabs
        label="Account sections"
        items={buildTabItems().filter((item) => item.value !== 'activity')}
        defaultValue="activity"
      />,
    )
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Overview content')
  })

  it('gives each Tabs instance unique ids', () => {
    render(
      <>
        <Tabs label="First group" items={buildTabItems()} />
        <Tabs label="Second group" items={buildTabItems()} />
      </>,
    )
    const tabs = screen.getAllByRole('tab')
    const ids = tabs.map((tab) => tab.id)
    expect(new Set(ids).size).toBe(tabs.length)
  })
})
