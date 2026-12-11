import { describe, expect, it } from 'vitest'
import type { TrackedJob } from '@/types/jobs'
import { describeJobStatus, displayStatus, isTerminalStatus } from './jobStatus'

function job(overrides: Partial<TrackedJob>): TrackedJob {
  return {
    jobId: 'job_1',
    status: 'queued',
    progress: 0,
    createdAt: '2026-12-11T10:00:00Z',
    error: null,
    productId: 'ast_00001',
    productName: 'Oak chair',
    label: 'Oak chair (ast_00001)',
    serverState: 'live',
    ...overrides,
  }
}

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

describe('describeJobStatus', () => {
  it('describes every display status', () => {
    expect(describeJobStatus('queued')).toEqual({
      label: 'Queued',
      tone: 'neutral',
      icon: 'clock',
    })
    expect(describeJobStatus('running')).toEqual({
      label: 'In progress',
      tone: 'info',
      icon: 'loader',
    })
    expect(describeJobStatus('done')).toEqual({
      label: 'Completed',
      tone: 'success',
      icon: 'check',
    })
    expect(describeJobStatus('cancelled')).toEqual({
      label: 'Cancelled',
      tone: 'warning',
      icon: 'ban',
    })
    expect(describeJobStatus('failed')).toEqual({
      label: 'Failed',
      tone: 'danger',
      icon: 'alert',
    })
    expect(describeJobStatus('unknown')).toEqual({
      label: 'Status unknown',
      tone: 'neutral',
      icon: 'help',
    })
  })
})

describe('displayStatus', () => {
  it('shows the server status for a live job', () => {
    expect(displayStatus(job({ status: 'running' }))).toBe('running')
  })

  it('shows unknown for an active job the server no longer knows', () => {
    expect(displayStatus(job({ status: 'running', serverState: 'gone' }))).toBe(
      'unknown',
    )
  })

  it('keeps the last terminal status for a job the server no longer knows', () => {
    expect(displayStatus(job({ status: 'done', serverState: 'gone' }))).toBe(
      'done',
    )
  })
})
