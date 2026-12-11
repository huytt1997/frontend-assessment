import { describe, expect, it } from 'vitest'
import { resolveAssetUrl } from './assetUrl'

const API_BASE = 'http://localhost:8000'

describe('resolveAssetUrl', () => {
  it('resolves a relative asset path against the absolute API base', () => {
    expect(resolveAssetUrl('/img/assets/a.png', API_BASE)).toBe(
      'http://localhost:8000/img/assets/a.png',
    )
  })

  it('resolves against the page origin when the API base is a relative path', () => {
    expect(resolveAssetUrl('/img/assets/a.png', '/mock-api')).toBe(
      `${window.location.origin}/img/assets/a.png`,
    )
  })

  it('keeps the API origin even when the base has a path prefix', () => {
    expect(resolveAssetUrl('/img/assets/a.png', 'https://api.test/v1')).toBe(
      'https://api.test/img/assets/a.png',
    )
  })
})
