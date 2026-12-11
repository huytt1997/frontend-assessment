import { useState, type ReactNode } from 'react'
import {
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ShortcutsProvider } from '@/components/shortcuts/ShortcutsProvider'
import { useShortcuts } from '@/components/shortcuts/useShortcuts'

const HELP_NAME = 'Keyboard shortcuts'

type ProbeProps = { onSearch?: () => void; scope?: string }

function SearchProbe({
  onSearch = () => undefined,
  scope = 'Search',
}: ProbeProps) {
  useShortcuts(
    [{ combo: 'mod+k', description: 'Search projects', handler: onSearch }],
    { scope },
  )
  return null
}

function renderRegistry(ui: ReactNode) {
  return render(<ShortcutsProvider isMac={false}>{ui}</ShortcutsProvider>)
}

function pressOnPage(
  key: string,
  init: KeyboardEventInit = {},
  target: Element = document.body,
) {
  fireEvent.keyDown(target, { key, ...init })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ShortcutsProvider', () => {
  it('lists registered shortcuts', () => {
    renderRegistry(<SearchProbe />)

    pressOnPage('?', { shiftKey: true })

    const dialog = screen.getByRole('dialog', { name: HELP_NAME })
    const search = within(dialog).getByRole('region', { name: 'Search' })
    expect(within(search).getByText('Ctrl K')).toBeInTheDocument()
    expect(within(search).getByText('Search projects')).toBeInTheDocument()
    expect(
      within(dialog).getByText('Show keyboard shortcuts'),
    ).toBeInTheDocument()
  })

  it('unregisters on unmount', () => {
    const onSearch = vi.fn()
    function Toggle() {
      const [mounted, setMounted] = useState(true)
      return (
        <>
          <button type="button" onClick={() => setMounted(false)}>
            Unmount probe
          </button>
          {mounted ? <SearchProbe onSearch={onSearch} /> : null}
        </>
      )
    }
    renderRegistry(<Toggle />)

    fireEvent.click(screen.getByRole('button', { name: 'Unmount probe' }))
    pressOnPage('k', { ctrlKey: true })
    expect(onSearch).not.toHaveBeenCalled()

    pressOnPage('?', { shiftKey: true })
    const dialog = screen.getByRole('dialog', { name: HELP_NAME })
    expect(
      within(dialog).queryByText('Search projects'),
    ).not.toBeInTheDocument()
  })

  it('question mark opens help', () => {
    renderRegistry(<SearchProbe />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    pressOnPage('?', { shiftKey: true })
    expect(screen.getByRole('dialog', { name: HELP_NAME })).toBeInTheDocument()

    pressOnPage('Escape')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('ignores the question mark while typing in a field', () => {
    renderRegistry(<input aria-label="Notes" />)
    const field = screen.getByRole('textbox', { name: 'Notes' })

    pressOnPage('?', { shiftKey: true }, field)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('last registration wins and warns about the repeated combo', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    function Duplicates() {
      useShortcuts(
        [{ combo: 'mod+k', description: 'First', handler: vi.fn() }],
        {
          scope: 'Search',
        },
      )
      useShortcuts(
        [{ combo: 'ctrl+k', description: 'Second', handler: vi.fn() }],
        {
          scope: 'Other',
        },
      )
      return null
    }
    renderRegistry(<Duplicates />)

    pressOnPage('?', { shiftKey: true })

    const dialog = screen.getByRole('dialog', { name: HELP_NAME })
    expect(within(dialog).getByText('Second')).toBeInTheDocument()
    expect(within(dialog).queryByText('First')).not.toBeInTheDocument()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Ctrl K'))
  })

  it('throws outside a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() =>
      renderHook(() =>
        useShortcuts([{ combo: 'k', description: 'x', handler: vi.fn() }]),
      ),
    ).toThrow('useShortcuts must be used inside a <ShortcutsProvider>.')
  })
})
