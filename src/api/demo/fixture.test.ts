// @vitest-environment node
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { demoUsersSchema } from './types'

const FIXTURE_PATH = fileURLToPath(
  new URL('../../../public/mock-api/users.json', import.meta.url),
)

describe('mock-api users fixture', () => {
  it('matches the demo user schema', () => {
    const json: unknown = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8'))

    const result = demoUsersSchema.safeParse(json)

    expect(result.success).toBe(true)
    expect(result.success && result.data).toHaveLength(8)
  })
})
