import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ReactElement } from 'react'
import {
  jsonResponse,
  errorResponse,
} from '@/components/catalog/catalogTestApi'
import type { SpinViewerProps } from '@/components/product/SpinViewer'
import { screen } from '@/test/render'
import {
  PRODUCT_ID,
  framesBody,
  renderPage,
  stubFrames,
} from './ProductDetailPage.testApi'

// The viewer crashes only while `viewer.crash` is set, so one test can break it on purpose.
const viewer = vi.hoisted(() => ({ crash: false }))
vi.mock('@/components/product/SpinViewer', async (importOriginal) => {
  const actual = await importOriginal<{
    SpinViewer: (props: SpinViewerProps) => ReactElement
  }>()
  return {
    ...actual,
    SpinViewer: (props: SpinViewerProps) => {
      if (viewer.crash) throw new Error('viewer exploded')
      return <actual.SpinViewer {...props} />
    },
  }
})

describe('ProductDetailPage viewer section', () => {
  afterEach(() => {
    viewer.crash = false
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('frames error is retryable and isolated', async () => {
    let attempts = 0
    stubFrames((productId) => {
      attempts += 1
      return attempts === 1
        ? errorResponse(500)
        : jsonResponse(framesBody(productId))
    })
    const { user } = renderPage(`/products/${PRODUCT_ID}`)

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: "Couldn't load the 360° view",
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Oak bench' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('slider', { name: 'Rotation angle' }),
    ).toBeInTheDocument()
  })

  it('viewer crash is isolated', async () => {
    viewer.crash = true
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    stubFrames((productId) => jsonResponse(framesBody(productId)))

    renderPage(`/products/${PRODUCT_ID}`)

    expect(
      await screen.findByText('The 360° viewer stopped working'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Oak bench' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Back to catalog' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('complementary', { name: 'Product actions' }),
    ).toBeInTheDocument()
  })

  it('shows the empty state when the product has no frames', async () => {
    stubFrames((productId) => jsonResponse(framesBody(productId, 0)))

    renderPage(`/products/${PRODUCT_ID}`)

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'No 360° view is available for this product',
      }),
    ).toBeInTheDocument()
  })
})
