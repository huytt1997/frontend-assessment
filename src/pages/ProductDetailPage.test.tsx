import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  jsonResponse,
  errorResponse,
} from '@/components/catalog/catalogTestApi'
import { screen } from '@/test/render'
import {
  PRODUCT_ID,
  framesBody,
  renderPage,
  stubFrames,
} from './ProductDetailPage.testApi'

const CREATE_BUTTON_NAME = 'Create 360° Product View'

describe('ProductDetailPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('uses cached catalog data when present', async () => {
    stubFrames((productId) => jsonResponse(framesBody(productId)))

    renderPage(`/products/${PRODUCT_ID}`)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Oak bench' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Project')).toBeInTheDocument()
    expect(screen.getByText('Hall')).toBeInTheDocument()
    expect(screen.getByText('Status')).toBeInTheDocument()
    expect(screen.getByText('Approved')).toBeInTheDocument()
  })

  it('falls back to the id on a deep link', async () => {
    stubFrames((productId) => jsonResponse(framesBody(productId)))

    renderPage(`/products/${PRODUCT_ID}`, null)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: `Product ${PRODUCT_ID}`,
      }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Project')).not.toBeInTheDocument()
    expect(screen.queryByText('Status')).not.toBeInTheDocument()
  })

  it('unknown product shows not found', async () => {
    stubFrames(() => errorResponse(404))

    renderPage('/products/ast_99999', null)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Product not found',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Browse the catalog' }),
    ).toHaveAttribute('href', '/')
  })

  it('offers the job panel for a found product', async () => {
    stubFrames((productId) => jsonResponse(framesBody(productId)))

    renderPage(`/products/${PRODUCT_ID}`)

    expect(
      await screen.findByRole('button', { name: CREATE_BUTTON_NAME }),
    ).toBeInTheDocument()
  })

  it('shows no job panel on the not-found state', async () => {
    stubFrames(() => errorResponse(404))

    renderPage('/products/ast_99999', null)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Product not found',
      }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: CREATE_BUTTON_NAME }),
    ).not.toBeInTheDocument()
  })

  it('an id longer than 64 characters shows not found without a request', () => {
    const fetchMock = stubFrames(() => jsonResponse(framesBody(PRODUCT_ID)))

    renderPage(`/products/${'a'.repeat(65)}`, null)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Product not found' }),
    ).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
