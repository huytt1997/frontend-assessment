import { afterEach, describe, expect, it, vi } from 'vitest'
import { frameImage, preloadImage, retainFrames } from './preloadImage'

// jsdom never loads images, so the test drives the load and decode outcomes by hand.
class FakeImage {
  static instances: FakeImage[] = []
  src = ''
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  decode?: () => Promise<void>

  constructor() {
    FakeImage.instances.push(this)
  }
}

function lastImage(): FakeImage {
  const image = FakeImage.instances.at(-1)
  if (!image) throw new Error('no image was created')
  return image
}

describe('preloadImage', () => {
  afterEach(() => {
    FakeImage.instances = []
    retainFrames([])
    vi.unstubAllGlobals()
  })

  it('requests the url and resolves once the image has loaded', async () => {
    vi.stubGlobal('Image', FakeImage)

    const promise = preloadImage('/img/frames/ast_00007/0.png')
    expect(lastImage().src).toBe('/img/frames/ast_00007/0.png')
    lastImage().onload?.()

    await expect(promise).resolves.toBeUndefined()
  })

  it('rejects when the image fails to load', async () => {
    vi.stubGlobal('Image', FakeImage)

    const promise = preloadImage('/img/frames/ast_00007/0.png')
    lastImage().onerror?.()

    await expect(promise).rejects.toThrow('Frame image could not be loaded')
  })

  it('waits for decode() before resolving', async () => {
    vi.stubGlobal('Image', FakeImage)
    let finishDecode: () => void = () => undefined
    const decode = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishDecode = resolve
        }),
    )

    const promise = preloadImage('/img/frames/ast_00007/0.png')
    lastImage().decode = decode
    lastImage().onload?.()
    let settled = false
    void promise.then(() => {
      settled = true
    })
    await Promise.resolve()

    expect(decode).toHaveBeenCalledTimes(1)
    expect(settled).toBe(false)
    finishDecode()
    await expect(promise).resolves.toBeUndefined()
  })

  it('rejects when decoding fails', async () => {
    vi.stubGlobal('Image', FakeImage)

    const promise = preloadImage('/img/frames/ast_00007/0.png')
    lastImage().decode = () => Promise.reject(new Error('EncodingError'))
    lastImage().onload?.()

    await expect(promise).rejects.toThrow('EncodingError')
  })

  it('frameImage returns the element that preloaded the frame', async () => {
    vi.stubGlobal('Image', FakeImage)
    const url = '/img/frames/ast_00042/0.png'

    const promise = preloadImage(url)
    const loaded = lastImage()
    loaded.onload?.()
    await promise

    expect(frameImage(url)).toBe(loaded)
  })

  it('frameImage gives an unloaded element for a url that was never preloaded', () => {
    vi.stubGlobal('Image', FakeImage)
    const url = '/img/frames/ast_00042/never.png'

    const image = frameImage(url)

    expect(image.src).toBe(url)
    expect(image.onload).toBeNull()
  })

  it('retainFrames keeps a decoded frame that is inside the kept set', async () => {
    vi.stubGlobal('Image', FakeImage)
    const url = '/img/frames/ast_00042/3.png'

    const promise = preloadImage(url)
    const loaded = lastImage()
    loaded.onload?.()
    await promise
    retainFrames([url])

    expect(frameImage(url)).toBe(loaded)
  })

  it('retainFrames releases a decoded frame outside the kept set', async () => {
    vi.stubGlobal('Image', FakeImage)
    const url = '/img/frames/ast_00042/20.png'

    const promise = preloadImage(url)
    const loaded = lastImage()
    loaded.onload?.()
    await promise
    retainFrames(['/img/frames/ast_00042/21.png'])

    const released = frameImage(url)
    expect(released).not.toBe(loaded)
    expect(released.src).toBe(url)
  })

  it('frameImage re-creates a released frame and keeps the new element for later shows', async () => {
    vi.stubGlobal('Image', FakeImage)
    const url = '/img/frames/ast_00042/22.png'

    const promise = preloadImage(url)
    lastImage().onload?.()
    await promise
    retainFrames([])
    const again = frameImage(url)

    expect(frameImage(url)).toBe(again)
  })
})
