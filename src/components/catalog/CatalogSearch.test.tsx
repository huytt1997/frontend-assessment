import { act, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { CatalogPage } from '@/pages/CatalogPage'
import { LocationProbe } from './LocationProbe'
import {
  assetWire,
  jsonResponse,
  resetViewport,
  setViewport,
  stubCatalogApi,
  wirePage,
} from './catalogTestApi'

const PC_WIDTH = 1280
const PC_HEIGHT = 900
const MAX_QUERY_LENGTH = 100

function renderCatalog(route = '/') {
  return renderWithProviders(
    <>
      <CatalogPage />
      <LocationProbe />
    </>,
    { route },
  )
}

function searchBox() {
  return screen.getByRole('searchbox', { name: 'Search products by name' })
}

function queryOf(url: URL) {
  return url.searchParams.get('q')
}

afterEach(() => {
  resetViewport()
  vi.restoreAllMocks()
})

describe('catalog search', () => {
  it('debounced search updates the URL and results', async () => {
    setViewport(PC_WIDTH, PC_HEIGHT)
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const fetchMock = stubCatalogApi((url) =>
      queryOf(url) === 'oak'
        ? jsonResponse(
            wirePage([assetWire(1, 'Oak 1'), assetWire(2, 'Oak 2')], null, 2),
          )
        : jsonResponse(wirePage([assetWire(3)], null, 10000)),
    )
    const { user } = renderCatalog()
    await screen.findByText('10,000 products')

    await user.type(searchBox(), 'oak')

    expect(await screen.findByText('2 results for “oak”')).toBeInTheDocument()
    expect(screen.getByTestId('location-search')).toHaveTextContent('?q=oak')
    const oakRequests = fetchMock.mock.calls.filter(([url]) =>
      String(url).includes('q=oak'),
    )
    expect(oakRequests).toHaveLength(1)
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }))

    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(await screen.findByText('10,000 products')).toBeInTheDocument()
    expect(screen.getByTestId('location-search')).toHaveTextContent(/^$/)
  })

  it('stale query responses are ignored', async () => {
    setViewport(PC_WIDTH, PC_HEIGHT)
    let releaseSlow: (response: Response) => void = () => {}
    stubCatalogApi((url) => {
      if (queryOf(url) === 'slow') {
        return new Promise<Response>((resolve) => (releaseSlow = resolve))
      }
      if (queryOf(url) === 'fast') {
        return jsonResponse(wirePage([assetWire(7, 'Fast 7')], null, 1))
      }
      return jsonResponse(wirePage([], null, 10000))
    })
    const { user } = renderCatalog('/?q=slow')
    await waitFor(() => expect(searchBox()).toHaveValue('slow'))

    await user.clear(searchBox())
    await user.type(searchBox(), 'fast')
    expect(await screen.findByText('1 result for “fast”')).toBeInTheDocument()

    await act(async () =>
      releaseSlow(jsonResponse(wirePage([assetWire(9, 'Slow 9')], null, 1))),
    )
    expect(screen.queryByText('Slow 9')).not.toBeInTheDocument()
    expect(screen.getByText('1 result for “fast”')).toBeInTheDocument()
  })

  it('shows an empty result with Clear search', async () => {
    setViewport(PC_WIDTH, PC_HEIGHT)
    stubCatalogApi((url) =>
      queryOf(url) === 'zzz'
        ? jsonResponse(wirePage([], null, 0))
        : jsonResponse(wirePage([assetWire(1)], null, 10000)),
    )
    const { user } = renderCatalog('/?q=zzz')

    const heading = await screen.findByRole('heading', {
      name: 'No products match “zzz”',
    })
    const emptyState = heading.parentElement as HTMLElement
    await user.click(
      within(emptyState).getByRole('button', { name: 'Clear search' }),
    )

    expect(await screen.findByText('10,000 products')).toBeInTheDocument()
    expect(screen.getByTestId('location-search')).toHaveTextContent(/^$/)
  })

  it('trims a query longer than 100 characters before sending it', async () => {
    setViewport(PC_WIDTH, PC_HEIGHT)
    const fetchMock = stubCatalogApi(() => jsonResponse(wirePage([], null, 0)))

    renderCatalog(`/?q=${'a'.repeat(150)}`)

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    const sent = queryOf(new URL(String(fetchMock.mock.calls[0]?.[0])))
    expect(sent).toHaveLength(MAX_QUERY_LENGTH)
  })
})
