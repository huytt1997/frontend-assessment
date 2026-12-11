import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { Product } from '@/types/catalog'
import { CatalogGrid } from './CatalogGrid'

const VIEWPORT_HEIGHT_PX = 900
const WIDE_WIDTH_PX = 1280 // 6 columns, 280 px rows
const PAGE_SIZE = 48

function makeProducts(count: number): Product[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `ast_${String(index + 1).padStart(5, '0')}`,
    name: `Chair ${index + 1}`,
    project: 'Hall',
    status: 'approved',
    createdAt: '2026-12-01T10:00:00Z',
    imageUrl: `http://localhost:8000/img/assets/ast_${index + 1}.png`,
  }))
}

// jsdom has no layout: the grid measures its width from clientWidth.
function setWidth(width: number) {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => width,
  })
}

type GridOverrides = Partial<Parameters<typeof CatalogGrid>[0]>

function renderGrid(products: Product[], overrides: GridOverrides = {}) {
  const props = {
    products,
    hasNextPage: true,
    isFetchingNextPage: false,
    isFetchNextPageError: false,
    onLoadMore: vi.fn(),
    onRetryMore: vi.fn(),
    total: products.length,
    ...overrides,
  }
  render(
    <MemoryRouter>
      <CatalogGrid {...props} />
    </MemoryRouter>,
  )
  return props
}

describe('CatalogGrid', () => {
  beforeEach(() => {
    vi.stubGlobal('innerHeight', VIEWPORT_HEIGHT_PX)
    setWidth(WIDE_WIDTH_PX)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(HTMLElement.prototype, 'clientWidth')
  })

  it('calls onLoadMore when the range nears the end', () => {
    const { onLoadMore } = renderGrid(makeProducts(PAGE_SIZE))

    expect(onLoadMore).toHaveBeenCalled()
  })

  it('does not call onLoadMore when the range is far from the end', () => {
    const { onLoadMore } = renderGrid(makeProducts(PAGE_SIZE * 4))

    expect(onLoadMore).not.toHaveBeenCalled()
  })

  it('does not call onLoadMore while isFetchNextPageError', () => {
    const { onLoadMore } = renderGrid(makeProducts(PAGE_SIZE), {
      isFetchNextPageError: true,
    })

    expect(onLoadMore).not.toHaveBeenCalled()
  })

  it('re-flows on resize without losing the first card', () => {
    renderGrid(makeProducts(PAGE_SIZE))
    expect(screen.getByText('ast_00001')).toBeInTheDocument()

    setWidth(390)
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })

    expect(screen.getByText('ast_00001')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute(
      'aria-posinset',
      '1',
    )
  })
})
