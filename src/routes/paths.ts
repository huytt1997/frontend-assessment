// Single source of truth for application URLs. Link targets and route definitions both use these.
export const paths = {
  catalog: '/',
  product: '/products/:productId',
  jobs: '/jobs',
} as const

export function productPath(id: string): string {
  return `/products/${encodeURIComponent(id)}`
}
