import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_DEBOUNCE_MS } from '@/hooks/useDebounce'
import { FilterBar } from './FilterBar'

describe('FilterBar search sync', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('follows a search change made by the caller', () => {
    const onSearchChange = vi.fn()
    const { rerender } = render(
      <FilterBar search="" onSearchChange={onSearchChange} />,
    )

    rerender(<FilterBar search="preset" onSearchChange={onSearchChange} />)

    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue(
      'preset',
    )
    expect(onSearchChange).not.toHaveBeenCalled()
  })

  it('keeps typed text when the caller echoes the settled search back', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onSearchChange = vi.fn()
    const { rerender } = render(
      <FilterBar search="" onSearchChange={onSearchChange} />,
    )
    const box = screen.getByRole('searchbox', { name: 'Search' })

    await user.type(box, 'abc')
    act(() => {
      vi.advanceTimersByTime(DEFAULT_DEBOUNCE_MS)
    })
    expect(onSearchChange).toHaveBeenLastCalledWith('abc')

    rerender(<FilterBar search="abc" onSearchChange={onSearchChange} />)
    expect(box).toHaveValue('abc')

    await user.type(box, 'd')
    expect(box).toHaveValue('abcd')
  })
})
