import { describe, expect, it } from 'vitest'
import { detectIsMac } from '@/lib/hotkeys/detectIsMac'

describe('detectIsMac', () => {
  it('reads the platform string or the user agent', () => {
    expect(detectIsMac({ platform: 'MacIntel' })).toBe(true)
    expect(
      detectIsMac({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      }),
    ).toBe(true)
    expect(
      detectIsMac({
        platform: 'Win32',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
      }),
    ).toBe(false)
    expect(detectIsMac({})).toBe(false)
  })
})
