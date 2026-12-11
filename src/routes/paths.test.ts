import { describe, expect, it } from 'vitest'
import { paths, productPath } from './paths'

describe('paths', () => {
  it('productPath encodes the id', () => {
    expect(productPath('a b/c')).toBe('/products/a%20b%2Fc')
  })

  it('exposes the three Phiro routes', () => {
    expect(paths).toEqual({
      catalog: '/',
      product: '/products/:productId',
      jobs: '/jobs',
    })
  })
})
