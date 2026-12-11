import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Unmount everything rendered by a test so tests stay isolated from each other.
afterEach(() => {
  cleanup()
})

// jsdom has no canvas 2D context. Default to none, so components take their no-canvas
// fallback. Tests that need drawing install their own context with vi.spyOn.
// Node-environment test files have no DOM, so the stub applies only when jsdom is present.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = () => null
}
