// Single source of truth for application URLs. Link targets and route definitions both use these.
export const paths = {
  home: '/',
  components: '/components',
  componentDemo: '/components/:demoId',
  dataExample: '/examples/data',
  formExample: '/examples/form',
} as const

export function demoPath(id: string): string {
  return `${paths.components}/${encodeURIComponent(id)}`
}
