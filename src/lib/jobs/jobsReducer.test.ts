import { describe, expect, it } from 'vitest'
import type { TrackedJob } from '@/types/jobs'
import { jobsReducer } from './jobsReducer'

function trackedJob(jobId: string): TrackedJob {
  return {
    jobId,
    status: 'queued',
    progress: 0,
    createdAt: '2026-12-11T10:00:00Z',
    error: null,
    productId: 'ast_00001',
    productName: 'Oak chair',
    label: 'Oak chair (ast_00001)',
    serverState: 'live',
  }
}

describe('jobsReducer', () => {
  it('prepends a tracked job so the newest comes first', () => {
    const next = jobsReducer([trackedJob('job_a')], {
      type: 'tracked',
      job: trackedJob('job_b'),
    })
    expect(next.map((job) => job.jobId)).toEqual(['job_b', 'job_a'])
  })

  it('ignores a repeated tracked event for the same job id', () => {
    const next = jobsReducer([trackedJob('job_a')], {
      type: 'tracked',
      job: trackedJob('job_a'),
    })
    expect(next.map((job) => job.jobId)).toEqual(['job_a'])
  })

  it('does not change the previous state', () => {
    const previous = [trackedJob('job_a')]
    jobsReducer(previous, { type: 'tracked', job: trackedJob('job_b') })
    expect(previous.map((job) => job.jobId)).toEqual(['job_a'])
  })

  it('starts a list from empty', () => {
    const next = jobsReducer([], { type: 'tracked', job: trackedJob('job_a') })
    expect(next.map((job) => job.jobId)).toEqual(['job_a'])
  })
})
