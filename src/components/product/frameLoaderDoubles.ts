// Test-only helpers for the frame preloader: frame url lists and a loader the test settles by hand.
import { vi } from 'vitest'

export type OpenRequest = {
  url: string
  resolve: () => void
  reject: () => void
}

export const frameUrls = (productId: string, count: number) =>
  Array.from(
    { length: count },
    (_, index) => `/img/frames/${productId}/${index}.png`,
  )

// A loader whose requests stay open until the test settles them.
export function controllableLoader() {
  const open: OpenRequest[] = []
  const loader = vi.fn(
    (url: string) =>
      new Promise<void>((resolve, reject) => {
        open.push({ url, resolve, reject })
      }),
  )
  return { loader, open }
}

// Settles the open request for `url` and removes it from the open list.
export function settle(
  open: OpenRequest[],
  url: string,
  outcome: 'loaded' | 'failed',
) {
  const index = open.findIndex((request) => request.url === url)
  const request = open.splice(index, 1)[0]
  if (!request) throw new Error(`no open request for ${url}`)
  if (outcome === 'loaded') request.resolve()
  else request.reject()
}
