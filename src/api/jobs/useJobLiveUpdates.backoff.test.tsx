import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { JobsAction } from '@/types/jobs'
import {
  fakeStreams,
  jsonResponse,
  tick,
  rateLimitedResponse,
  stubJobFetch,
  trackedJob,
  wireJob,
} from './jobTestApi'
import { JOB_POLL_INTERVAL_MS, useJobLiveUpdates } from './useJobLiveUpdates'

// Four active jobs: job_4, job_3 and job_2 stream, so job_1 is the only polled job.
const FOUR = [1, 2, 3, 4].map((n) =>
  trackedJob({ jobId: `job_${n}`, createdAt: `2026-12-11T10:0${n}:00Z` }),
)
const RETRY_AFTER_SECONDS = 7

describe('useJobLiveUpdates back-off and failures', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        'setTimeout',
        'clearTimeout',
        'setInterval',
        'clearInterval',
        'Date',
      ],
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('backs off on 429 until Retry-After has passed', async () => {
    const { factory } = fakeStreams()
    let calls = 0
    const fetchMock = stubJobFetch((id) => {
      calls += 1
      return calls === 1
        ? rateLimitedResponse(String(RETRY_AFTER_SECONDS))
        : jsonResponse(wireJob(id))
    })
    const started = Date.now()
    const { result } = renderHook(() =>
      useJobLiveUpdates(FOUR, vi.fn<(action: JobsAction) => void>(), {
        createEventSource: factory,
      }),
    )

    await tick(JOB_POLL_INTERVAL_MS)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(result.current).toEqual({
      kind: 'rate-limited',
      retryAt: started + JOB_POLL_INTERVAL_MS + RETRY_AFTER_SECONDS * 1000,
    })

    await tick(JOB_POLL_INTERVAL_MS)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await tick(JOB_POLL_INTERVAL_MS)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(result.current).toBeNull()
  })

  it('reports network trouble until the next success', async () => {
    const { factory } = fakeStreams()
    let calls = 0
    stubJobFetch((id) => {
      calls += 1
      if (calls === 1) throw new TypeError('Failed to fetch')
      return jsonResponse(wireJob(id))
    })
    const { result } = renderHook(() =>
      useJobLiveUpdates(FOUR, vi.fn<(action: JobsAction) => void>(), {
        createEventSource: factory,
      }),
    )

    await tick(JOB_POLL_INTERVAL_MS)
    expect(result.current).toEqual({ kind: 'unreachable' })

    await tick(JOB_POLL_INTERVAL_MS)
    expect(result.current).toBeNull()
  })

  it('a 404 on a poll dispatches gone and keeps the job listed', async () => {
    const { factory } = fakeStreams()
    stubJobFetch(() =>
      jsonResponse(
        { error: { code: 'not_found', message: 'Unknown job' } },
        404,
      ),
    )
    const dispatch = vi.fn<(action: JobsAction) => void>()
    const { result } = renderHook(() =>
      useJobLiveUpdates(FOUR, dispatch, { createEventSource: factory }),
    )

    await tick(JOB_POLL_INTERVAL_MS)

    expect(dispatch).toHaveBeenCalledWith({ type: 'gone', jobId: 'job_1' })
    expect(result.current).toBeNull()
  })
})
