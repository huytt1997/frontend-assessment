import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Unmount everything rendered by a test so tests stay isolated from each other.
// localStorage is cleared too, so a persisted job registry never leaks between tests.
// Guard on `localStorage` itself, not `window`: under the vmThreads pool a worker can
// still see a `window` global left over from a jsdom file it previously ran, even once
// it is back to running a node-environment file with no real localStorage.
afterEach(() => {
  cleanup()
  if (typeof localStorage !== 'undefined') localStorage.clear()
})

// jsdom has no canvas 2D context. Default to none, so components take their no-canvas
// fallback. Tests that need drawing install their own context with vi.spyOn.
// Node-environment test files have no DOM, so the stub applies only when jsdom is present.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = () => null
}
