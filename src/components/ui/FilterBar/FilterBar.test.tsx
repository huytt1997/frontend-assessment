import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_DEBOUNCE_MS } from '@/hooks/useDebounce'
import { FilterBar } from './FilterBar'
import type { FilterDefinition } from './types'

const filters: readonly FilterDefinition[] = [
  {
    id: 'status',
    label: 'Status',
    options: [
      { value: 'open', label: 'Open' },
      { value: 'closed', label: 'Closed' },
    ],
  },
]

describe('FilterBar', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('emits search and filter changes', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onSearchChange = vi.fn()
    const onFilterChange = vi.fn()
    render(
      <FilterBar
        filters={filters}
        onSearchChange={onSearchChange}
        onFilterChange={onFilterChange}
      />,
    )

    expect(screen.getByRole('search', { name: 'Filters' })).toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'abc')
    expect(onSearchChange).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(DEFAULT_DEBOUNCE_MS)
    })
    expect(onSearchChange).toHaveBeenLastCalledWith('abc')

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Status' }),
      'open',
    )
    expect(onFilterChange).toHaveBeenLastCalledWith('status', 'open')
  })

  it('shows reset only when search or a filter is active', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onReset = vi.fn()
    const { rerender } = render(
      <FilterBar filters={filters} onReset={onReset} />,
    )
    expect(
      screen.queryByRole('button', { name: 'Reset filters' }),
    ).not.toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'x')
    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(onReset).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByRole('button', { name: 'Reset filters' }),
    ).not.toBeInTheDocument()

    rerender(
      <FilterBar
        filters={filters}
        values={{ status: 'open' }}
        onReset={onReset}
      />,
    )
    expect(
      screen.getByRole('button', { name: 'Reset filters' }),
    ).toBeInTheDocument()
  })

  it('does not report the old search after reset', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onSearchChange = vi.fn()
    render(
      <FilterBar
        filters={filters}
        onSearchChange={onSearchChange}
        onReset={vi.fn()}
      />,
    )

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'old')
    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    act(() => {
      vi.advanceTimersByTime(DEFAULT_DEBOUNCE_MS * 2)
    })

    expect(onSearchChange).not.toHaveBeenCalledWith('old')
  })
})
