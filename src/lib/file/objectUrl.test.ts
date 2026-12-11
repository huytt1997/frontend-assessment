import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createObjectUrl, revokeObjectUrl } from './objectUrl'

// jsdom does not implement these; define them per test and remove them after.
beforeEach(() => {
  Object.defineProperty(URL, 'createObjectURL', {
    value: vi.fn(() => 'blob:mock'),
    configurable: true,
  })
  Object.defineProperty(URL, 'revokeObjectURL', {
    value: vi.fn(),
    configurable: true,
  })
})

afterEach(() => {
  Reflect.deleteProperty(URL, 'createObjectURL')
  Reflect.deleteProperty(URL, 'revokeObjectURL')
})

describe('objectUrl', () => {
  it('creates and revokes blob urls', () => {
    const blob = new Blob(['hi'], { type: 'text/plain' })

    expect(createObjectUrl(blob)).toBe('blob:mock')
    expect(URL.createObjectURL).toHaveBeenCalledWith(blob)

    revokeObjectUrl('blob:mock')
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock')
  })

  it('ignores non-blob urls when revoking', () => {
    revokeObjectUrl('https://example.com/y.pdf')
    expect(URL.revokeObjectURL).not.toHaveBeenCalled()
  })
})
