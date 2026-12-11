import { vi } from 'vitest'

// Test-only helper, never imported by production code. jsdom has no
// IntersectionObserver; this fake records observers and fires them on demand.
export class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = []

  readonly root: Element | Document | null = null
  readonly rootMargin = ''
  readonly scrollMargin = ''
  readonly thresholds: number[] = []
  callback: IntersectionObserverCallback
  observed: Element[] = []
  disconnected = false

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    FakeIntersectionObserver.instances.push(this)
  }

  observe(target: Element) {
    this.observed.push(target)
  }

  unobserve() {}

  disconnect() {
    this.disconnected = true
  }

  takeRecords(): IntersectionObserverEntry[] {
    return []
  }

  fire(target: Element, isIntersecting: boolean) {
    const entry = { target, isIntersecting } as IntersectionObserverEntry
    this.callback([entry], this)
  }
}

export function stubIntersectionObserver() {
  FakeIntersectionObserver.instances = []
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
}

export function latestIntersectionObserver(): FakeIntersectionObserver {
  const observer = FakeIntersectionObserver.instances.at(-1)
  if (!observer) throw new Error('no IntersectionObserver was created')
  return observer
}
