import { describe, expect, it } from 'vitest'
import type { JobSnapshot, TrackedJob } from '@/types/jobs'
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

function snapshot(
  jobId: string,
  overrides: Partial<JobSnapshot> = {},
): JobSnapshot {
  return {
    jobId,
    status: 'running',
    progress: 1,
    createdAt: '2026-12-11T10:00:00Z',
    error: null,
    ...overrides,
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

  it('applies a snapshot to the matching job and marks it live', () => {
    const state: TrackedJob[] = [
      { ...trackedJob('job_a'), serverState: 'gone' },
    ]
    const next = jobsReducer(state, {
      type: 'snapshot',
      snapshot: snapshot('job_a', { status: 'running', progress: 42 }),
    })
    expect(next[0]).toMatchObject({
      status: 'running',
      progress: 42,
      serverState: 'live',
    })
  })

  it('ignores a snapshot for an unknown job', () => {
    const state = [trackedJob('job_a')]
    const next = jobsReducer(state, {
      type: 'snapshot',
      snapshot: snapshot('job_zz', { progress: 50 }),
    })
    expect(next).toEqual(state)
  })

  it('terminal status is sticky and progress is monotonic', () => {
    let state: TrackedJob[] = [
      { ...trackedJob('job_a'), status: 'running', progress: 42 },
    ]

    state = jobsReducer(state, {
      type: 'snapshot',
      snapshot: snapshot('job_a', { status: 'running', progress: 30 }),
    })
    expect(state[0]).toMatchObject({ status: 'running', progress: 42 })

    state = jobsReducer(state, {
      type: 'snapshot',
      snapshot: snapshot('job_a', { status: 'cancelled', progress: 45 }),
    })
    expect(state[0]).toMatchObject({ status: 'cancelled', progress: 45 })

    // A late running event after the cancel must not resurrect the job.
    state = jobsReducer(state, {
      type: 'snapshot',
      snapshot: snapshot('job_a', { status: 'running', progress: 60 }),
    })
    expect(state[0]).toMatchObject({ status: 'cancelled', progress: 45 })
  })

  it('gone keeps the last snapshot', () => {
    const state: TrackedJob[] = [
      { ...trackedJob('job_a'), status: 'running', progress: 70 },
    ]
    const next = jobsReducer(state, { type: 'gone', jobId: 'job_a' })
    expect(next[0]).toMatchObject({
      status: 'running',
      progress: 70,
      serverState: 'gone',
    })
  })

  it('gone for an unknown job is ignored', () => {
    const state = [trackedJob('job_a')]
    expect(jobsReducer(state, { type: 'gone', jobId: 'job_zz' })).toEqual(state)
  })
})
