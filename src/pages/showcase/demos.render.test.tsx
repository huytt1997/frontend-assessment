import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { demos } from './demoRegistry'

describe('demos', () => {
  // Demos are lazy imports, so each one is loaded first, then rendered inside the test router
  // because demos may link through it.
  it.each(demos)('loads and renders every demo: $title', async ({ load }) => {
    const { default: Component } = await load()
    const { container } = renderWithProviders(<Component />)

    expect(container.textContent?.trim()).not.toBe('')
  })
})
