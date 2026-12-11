// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// A reviewer follows the README from a clean clone: backend first, then the frontend, then every
// check in order, then the teardown. Each step must appear, and in this order.
const README_URL = new URL('../../README.md', import.meta.url)
const PROCEDURE_STEPS = [
  'phiro-mock-backend',
  'docker compose up --build -d',
  'pnpm install',
  'pnpm dev',
  'pnpm exec playwright install chromium',
  'pnpm typecheck',
  'pnpm lint',
  'pnpm format:check',
  'pnpm test:run',
  'pnpm test:coverage',
  'pnpm test:e2e',
  'pnpm docker:up',
  'pnpm docker:down',
  'docker compose down',
]

describe('README', () => {
  it('README documents the run and test procedure', () => {
    const readme = readFileSync(README_URL, 'utf8')
    const positions = PROCEDURE_STEPS.map((step) => readme.indexOf(step))

    PROCEDURE_STEPS.forEach((step, index) => {
      expect(positions[index], `missing step: ${step}`).toBeGreaterThan(-1)
      if (index > 0) {
        expect(positions[index], `out of order: ${step}`).toBeGreaterThan(
          positions[index - 1],
        )
      }
    })
  })
})
