const LOAD_FAILED_MESSAGE = 'Frame image could not be loaded'

// Each frame element that loaded and decoded, by url. The viewer draws these same elements, so a
// shown frame is not decoded again while it is retained. retainFrames() drops the rest.
const loadedImages = new Map<string, HTMLImageElement>()

// Fetches an image into the browser cache. Resolves once the image is decoded, so a frame shown
// later does not flash blank. Rejects when the load or the decode fails. The message never
// includes the url.
export function preloadImage(url: string): Promise<void> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      resolve(image)
    }
    image.onerror = () => {
      reject(new Error(LOAD_FAILED_MESSAGE))
    }
    image.src = url
  }).then(async (image) => {
    // decode() is missing in some older engines; the load alone is then enough.
    if (typeof image.decode === 'function') await image.decode()
    loadedImages.set(url, image)
  })
}

// Keeps only the decoded frames whose urls are in `urls`; every other frame is released, so the
// browser can reclaim its bitmap. A released frame that is shown again is decoded again.
export function retainFrames(urls: readonly string[]): void {
  const keep = new Set(urls)
  for (const url of loadedImages.keys()) {
    if (!keep.has(url)) loadedImages.delete(url)
  }
}

// The element to draw for `url`: the one preloadImage loaded, when it is still retained. Otherwise
// a fresh element is created and retained, so the frame is decoded again on demand. It draws
// nothing until it loads; the caller draws it once its load event fires.
export function frameImage(url: string): HTMLImageElement {
  const loaded = loadedImages.get(url)
  if (loaded !== undefined) return loaded
  const image = new Image()
  image.src = url
  loadedImages.set(url, image)
  return image
}
