// @vitest-environment node
import { ESLint, type Linter } from 'eslint'
import { describe, expect, it } from 'vitest'

// Lints in-memory fixtures against the repo's real flat config. The fixture
// path only has to match the `**/*.{ts,tsx}` glob; the file is never written.
const FIXTURE_PATH = 'src/__fixture.ts'
const MAX_LINES = 150

const eslint = new ESLint({ cwd: process.cwd() })

async function ruleIdsFor(code: string): Promise<(string | null)[]> {
  const [result] = await eslint.lintText(code, { filePath: FIXTURE_PATH })
  return result.messages.map((message: Linter.LintMessage) => message.ruleId)
}

function linesOf(count: number): string {
  return Array.from(
    { length: count },
    (_, index) => `export const x${index} = ${index}`,
  ).join('\n')
}

describe('ESLint guard rails', () => {
  it('max-lines rejects a 151-line file', async () => {
    const ruleIds = await ruleIdsFor(linesOf(MAX_LINES + 1))

    expect(ruleIds).toContain('max-lines')
  })

  it('max-lines accepts a file of exactly 150 lines', async () => {
    const ruleIds = await ruleIdsFor(linesOf(MAX_LINES))

    expect(ruleIds).not.toContain('max-lines')
  })

  it('no-console allows only error and warn', async () => {
    expect(await ruleIdsFor("console.log('x')")).toContain('no-console')
    expect(await ruleIdsFor("console.error('ctx')")).not.toContain('no-console')
    expect(await ruleIdsFor("console.warn('ctx')")).not.toContain('no-console')
  })

  it('rejects explicit any', async () => {
    const ruleIds = await ruleIdsFor('export const f = (x: any) => x')

    expect(ruleIds).toContain('@typescript-eslint/no-explicit-any')
  })
})
