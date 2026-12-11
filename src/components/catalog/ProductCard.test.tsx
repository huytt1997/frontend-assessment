import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/test/render'
import type { Product } from '@/types/catalog'
import { ProductCard } from './ProductCard'

const product: Product = {
  id: 'ast_00042',
  name: 'Oak bench',
  project: 'Hall',
  status: 'approved',
  createdAt: '2026-12-01T10:00:00Z',
  imageUrl: 'http://localhost:8000/img/assets/ast_00042.png',
}

function renderCard() {
  return renderWithProviders(
    <ul>
      <ProductCard product={product} position={5} setSize={10000} />
    </ul>,
  )
}

describe('ProductCard', () => {
  it('image is lazy', () => {
    const { container } = renderCard()

    expect(container.querySelector('img')).toHaveAttribute('loading', 'lazy')
  })

  it('links to the product page', () => {
    renderCard()

    const link = screen.getByRole('link', { name: /Oak bench/ })
    expect(link).toHaveAttribute('href', '/products/ast_00042')
    expect(link).toHaveAccessibleName(expect.stringContaining('Hall'))
  })

  it('shows the product id on its own caption line', () => {
    renderCard()

    expect(screen.getByText('ast_00042')).toBeInTheDocument()
  })

  it('announces its position in the full list', () => {
    renderCard()

    const item = screen.getByRole('listitem')
    expect(item).toHaveAttribute('aria-posinset', '5')
    expect(item).toHaveAttribute('aria-setsize', '10000')
  })
})
