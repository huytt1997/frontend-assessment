import { describe, expect, it } from 'vitest'
import { MAX_JOB_LABEL_LENGTH } from '@/types/jobs'
import { buildJobLabel } from './buildJobLabel'

// Length is counted in code points, the unit the backend uses for `label` (max 100).
const codePointLength = (value: string) => Array.from(value).length

describe('buildJobLabel', () => {
  it('joins the product name and the id', () => {
    expect(buildJobLabel({ id: 'ast_1', name: 'Oak chair' })).toBe(
      'Oak chair (ast_1)',
    )
  })

  it('uses the id alone when the name is unknown', () => {
    expect(buildJobLabel({ id: 'ast_1', name: null })).toBe('ast_1')
  })

  it('treats a blank name as unknown', () => {
    expect(buildJobLabel({ id: 'ast_1', name: '   ' })).toBe('ast_1')
  })

  it('keeps a name that fits the limit exactly', () => {
    // " (ast_1)" is 8 characters, so a 92-character name makes exactly 100.
    const name = 'x'.repeat(92)
    const label = buildJobLabel({ id: 'ast_1', name })
    expect(label).toBe(`${name} (ast_1)`)
    expect(codePointLength(label)).toBe(MAX_JOB_LABEL_LENGTH)
  })

  it('shortens a long name so the label is exactly the limit and ends with the id', () => {
    const label = buildJobLabel({ id: 'ast_1', name: 'x'.repeat(120) })
    expect(codePointLength(label)).toBe(MAX_JOB_LABEL_LENGTH)
    expect(label.endsWith('… (ast_1)')).toBe(true)
  })

  it('counts code points, so emoji in a long name are not split', () => {
    const label = buildJobLabel({ id: 'ast_1', name: '😀'.repeat(120) })
    expect(codePointLength(label)).toBe(MAX_JOB_LABEL_LENGTH)
    expect(label.endsWith('… (ast_1)')).toBe(true)
  })
})
