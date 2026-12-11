import { act, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { LocationProbe } from '@/components/catalog/LocationProbe'
import {
  assetWire,
  errorResponse,
  jsonResponse,
  requestedQueries,
  resetViewport,
  setViewport,
  stubCatalogApi,
  wirePage,
} from '@/components/catalog/catalogTestApi'
import { CatalogPage } from './CatalogPage'

const PAGE_SIZE = 48
const TOTAL = 10000
const PC_WIDTH = 1280
const PC_HEIGHT = 900

function firstPage(total = TOTAL, nextCursor: string | null = 'c2') {
  const items = Array.from({ length: PAGE_SIZE }, (_, i) => assetWire(i + 1))
  return wirePage(items, nextCursor, total)
}

function renderCatalog(route = '/') {
  return renderWithProviders(
    <>
      <CatalogPage />
      <LocationProbe />
    </>,
    { route },
  )
}

afterEach(() => {
  resetViewport()
})

describe('CatalogPage', () => {
  it('shows the first page and the total', async () => {
    setViewport(PC_WIDTH, PC_HEIGHT)
    stubCatalogApi(() => jsonResponse(firstPage(TOTAL, null)))
    renderCatalog()

    expect(
      await screen.findByRole('heading', { name: 'Catalog' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('10,000 products')).toBeInTheDocument()
    expect(await screen.findByText('ast_00001')).toBeInTheDocument()
  })

  it('shows a loading status until the first page arrives', async () => {
    setViewport(PC_WIDTH, PC_HEIGHT)
    let release: (response: Response) => void = () => {}
    stubCatalogApi(
      () => new Promise<Response>((resolve) => (release = resolve)),
    )
    renderCatalog()

    expect(screen.getByRole('status')).toHaveTextContent('Loading products')
    await act(async () => release(jsonResponse(firstPage(TOTAL, null))))
    expect(await screen.findByText('10,000 products')).toBeInTheDocument()
  })

  it('shows an error with Try again on a failed first page', async () => {
    setViewport(PC_WIDTH, PC_HEIGHT)
    let failing = true
    stubCatalogApi(() =>
      failing ? errorResponse(500) : jsonResponse(firstPage(TOTAL, null)),
    )
    const { user } = renderCatalog()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("Couldn't load products")
    failing = false
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('10,000 products')).toBeInTheDocument()
  })

  it('keeps loaded cards and offers an inline retry when the next page fails', async () => {
    setViewport(PC_WIDTH, PC_HEIGHT)
    let failing = true
    const fetchMock = stubCatalogApi((url) => {
      if (url.searchParams.get('cursor') !== 'c2') {
        return jsonResponse(firstPage(96))
      }
      return failing
        ? errorResponse(500)
        : jsonResponse(wirePage([assetWire(49)], null, 96))
    })
    const { user } = renderCatalog()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent("Couldn't load more products.")
    expect(screen.getByText('ast_00001')).toBeInTheDocument()
    const nextPageRequests = requestedQueries(fetchMock).filter(
      (url) => url.searchParams.get('cursor') === 'c2',
    )
    expect(nextPageRequests).toHaveLength(1)

    failing = false
    await user.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('96 products')).toBeInTheDocument()
  })
})
