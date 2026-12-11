import { describe, expect, it } from 'vitest'
import { truncateText } from './truncateText'

describe('truncateText', () => {
  it('truncates to exact length including ellipsis', () => {
    const result = truncateText('Hello world', 8)
    expect(result).toBe('Hello w…')
    expect(result).toHaveLength(8)
  })

  it('keeps short text', () => {
    expect(truncateText('Hi', 8)).toBe('Hi')
    expect(truncateText('Exact', 5)).toBe('Exact')
  })

  it('handles zero and tiny limits', () => {
    expect(truncateText('Hello', 0)).toBe('')
    expect(truncateText('Hello', -3)).toBe('')
    expect(truncateText('Hello', 1)).toBe('H')
    expect(truncateText('Hello', 2, '...')).toBe('He')
  })

  it('accepts a custom ellipsis', () => {
    expect(truncateText('Hello world', 8, '...')).toBe('Hello...')
  })
})
