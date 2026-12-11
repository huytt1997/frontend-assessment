import { describe, expect, it } from 'vitest'
import { isTerminalStatus } from './jobStatus'

describe('isTerminalStatus', () => {
  it.each(['done', 'failed', 'cancelled'] as const)(
    'treats %s as terminal',
    (status) => {
      expect(isTerminalStatus(status)).toBe(true)
    },
  )

  it.each(['queued', 'running'] as const)('treats %s as active', (status) => {
    expect(isTerminalStatus(status)).toBe(false)
  })
})
