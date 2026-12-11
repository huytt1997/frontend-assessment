import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { normalizeSearchQuery } from '@/lib/normalizeSearchQuery'

export const SEARCH_PARAM = 'q'

// The catalog search lives in ?q= so a search can be shared and survives reload (AC-11).
// Writes replace the history entry, so typing does not fill the Back button.
export function useCatalogSearchParam(): [
  query: string,
  setQuery: (next: string) => void,
] {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = normalizeSearchQuery(searchParams.get(SEARCH_PARAM))

  const setQuery = useCallback(
    (next: string) => {
      const normalized = normalizeSearchQuery(next)
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous)
          if (normalized === '') params.delete(SEARCH_PARAM)
          else params.set(SEARCH_PARAM, normalized)
          return params
        },
        // The page scrolls to the top itself; the router must not reset scroll for a param change.
        { replace: true, preventScrollReset: true },
      )
    },
    [setSearchParams],
  )

  return [query, setQuery]
}
