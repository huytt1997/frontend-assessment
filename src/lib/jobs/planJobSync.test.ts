import { describe, expect, it } from 'vitest'
import type { JobStatus, TrackedJob } from '@/types/jobs'
import { MAX_JOB_STREAMS, planJobSync } from './planJobSync'

function job(
  jobId: string,
  createdAt: string,
  overrides: Partial<{ status: JobStatus; serverState: 'live' | 'gone' }> = {},
): TrackedJob {
  return {
    jobId,
    status: 'running',
    progress: 10,
    createdAt,
    error: null,
    productId: 'ast_00001',
    productName: null,
    label: 'ast_00001',
    serverState: 'live',
    ...overrides,
  }
}

// Five active jobs, deliberately not in newest-first order in the input array.
const FIVE_ACTIVE = [
  job('job_c', '2026-12-11T10:02:00Z'),
  job('job_a', '2026-12-11T10:00:00Z'),
  job('job_e', '2026-12-11T10:04:00Z'),
  job('job_b', '2026-12-11T10:01:00Z'),
  job('job_d', '2026-12-11T10:03:00Z'),
]

describe('planJobSync', () => {
  it('streams the newest active jobs and polls the rest', () => {
    expect(MAX_JOB_STREAMS).toBe(3)
    expect(planJobSync(FIVE_ACTIVE, new Set())).toEqual({
      stream: ['job_e', 'job_d', 'job_c'],
      poll: ['job_b', 'job_a'],
    })
  })

  it('sends a job whose stream failed to polling without taking a stream slot', () => {
    expect(planJobSync(FIVE_ACTIVE, new Set(['job_e']))).toEqual({
      stream: ['job_d', 'job_c', 'job_b'],
      poll: ['job_e', 'job_a'],
    })
  })

  it('excludes terminal and gone jobs from both lists', () => {
    const jobs = [
      job('job_done', '2026-12-11T10:05:00Z', { status: 'done' }),
      job('job_cancelled', '2026-12-11T10:04:00Z', { status: 'cancelled' }),
      job('job_gone', '2026-12-11T10:03:00Z', { serverState: 'gone' }),
      job('job_live', '2026-12-11T10:00:00Z'),
    ]
    expect(planJobSync(jobs, new Set())).toEqual({
      stream: ['job_live'],
      poll: [],
    })
  })

  it('accepts an explicit stream cap', () => {
    expect(planJobSync(FIVE_ACTIVE, new Set(), 1)).toEqual({
      stream: ['job_e'],
      poll: ['job_d', 'job_c', 'job_b', 'job_a'],
    })
  })

  it('plans nothing for an empty registry', () => {
    expect(planJobSync([], new Set())).toEqual({ stream: [], poll: [] })
  })
})
