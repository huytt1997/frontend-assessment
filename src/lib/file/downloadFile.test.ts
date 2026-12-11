import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { downloadFile } from './downloadFile'

type Click = { href: string; download: string; attached: boolean }

let clicks: Click[]

beforeEach(() => {
  clicks = []
  Object.defineProperty(URL, 'createObjectURL', {
    value: vi.fn(() => 'blob:mock'),
    configurable: true,
  })
  Object.defineProperty(URL, 'revokeObjectURL', {
    value: vi.fn(),
    configurable: true,
  })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    clicks.push({
      href: this.href,
      download: this.download,
      attached: this.isConnected,
    })
  })
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(URL, 'createObjectURL')
  Reflect.deleteProperty(URL, 'revokeObjectURL')
})

describe('downloadFile', () => {
  it('downloads a blob and revokes its url', () => {
    const blob = new Blob(['a,b'], { type: 'text/csv' })

    downloadFile(blob, 'a.csv')

    expect(URL.createObjectURL).toHaveBeenCalledWith(blob)
    expect(clicks).toEqual([
      { href: 'blob:mock', download: 'a.csv', attached: true },
    ])
    expect(URL.revokeObjectURL).not.toHaveBeenCalled()

    vi.runOnlyPendingTimers()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock')
    expect(document.querySelector('a[download]')).toBeNull()
  })

  it('downloads an existing url without revoking', () => {
    downloadFile('https://example.com/y.pdf', 'y.pdf')

    expect(URL.createObjectURL).not.toHaveBeenCalled()
    expect(clicks).toEqual([
      { href: 'https://example.com/y.pdf', download: 'y.pdf', attached: true },
    ])

    vi.runOnlyPendingTimers()
    expect(URL.revokeObjectURL).not.toHaveBeenCalled()
  })
})
