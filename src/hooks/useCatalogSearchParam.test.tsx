import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { useCatalogSearchParam } from './useCatalogSearchParam'

function renderSearchParam(initialEntry: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
  )
  return renderHook(
    () => {
      const [query, setQuery] = useCatalogSearchParam()
      return { query, setQuery, search: useLocation().search }
    },
    { wrapper },
  )
}

describe('useCatalogSearchParam', () => {
  it('reads a normalized query from ?q=', () => {
    const { result } = renderSearchParam('/?q=%20%20oak%20')

    expect(result.current.query).toBe('oak')
  })

  it('writes the query to ?q= and removes it when cleared', () => {
    const { result } = renderSearchParam('/')

    act(() => {
      result.current.setQuery('lamp')
    })
    expect(result.current.search).toBe('?q=lamp')

    act(() => {
      result.current.setQuery('   ')
    })
    expect(result.current.search).toBe('')
    expect(result.current.query).toBe('')
  })
})
