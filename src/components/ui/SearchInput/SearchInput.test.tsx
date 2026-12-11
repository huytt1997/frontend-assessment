import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SearchInput } from './SearchInput'

const DEBOUNCE_MS = 300

describe('SearchInput', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('debounces onSearch', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onSearch = vi.fn()
    render(<SearchInput onSearch={onSearch} debounceMs={DEBOUNCE_MS} />)

    const box = screen.getByRole('searchbox', { name: 'Search' })
    await user.type(box, 'abc')
    expect(onSearch).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(DEBOUNCE_MS)
    })
    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(onSearch).toHaveBeenLastCalledWith('abc')
  })

  it('clears with button and escape', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const onSearch = vi.fn()
    render(<SearchInput defaultValue="rust" onSearch={onSearch} />)

    const box = screen.getByRole('searchbox', { name: 'Search' })
    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(box).toHaveValue('')
    expect(box).toHaveFocus()
    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(onSearch).toHaveBeenLastCalledWith('')

    // The pending debounce for the cleared value must not fire a second search.
    act(() => {
      vi.advanceTimersByTime(DEBOUNCE_MS)
    })
    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByRole('button', { name: 'Clear search' }),
    ).not.toBeInTheDocument()

    await user.type(box, 'go')
    expect(
      screen.getByRole('button', { name: 'Clear search' }),
    ).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(box).toHaveValue('')
    expect(onSearch).toHaveBeenLastCalledWith('')
  })
})
