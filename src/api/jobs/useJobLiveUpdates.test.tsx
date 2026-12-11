import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import type { JobsAction, TrackedJob } from '@/types/jobs'
import {
  fakeStreams,
  jobIdFromUrl,
  jsonResponse,
  tick,
  stubJobFetch,
  trackedJob,
  wireJob,
  type FakeJobStream,
} from './jobTestApi'
import { JOB_POLL_INTERVAL_MS, useJobLiveUpdates } from './useJobLiveUpdates'

// job_5 is the newest. With MAX_JOB_STREAMS = 3, job_5, job_4 and job_3 stream; job_2 and job_1 poll.
const FIVE = [1, 2, 3, 4, 5].map((n) =>
  trackedJob({ jobId: `job_${n}`, createdAt: `2026-12-11T10:0${n}:00Z` }),
)

function streamOf(streams: FakeJobStream[], jobId: string) {
  return streams.find((stream) => stream.url.endsWith(`/${jobId}/events`))
}

// A stream URL ends in /<job id>/events, so the job id is the segment before "events".
function streamJobId(url: string): string | undefined {
  return url.split('/').at(-2)
}

function polledIds(fetchMock: { mock: { calls: unknown[][] } }): string[] {
  return fetchMock.mock.calls.map(([url]) => jobIdFromUrl(String(url)))
}

describe('useJobLiveUpdates', () => {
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

  it('caps streams to the newest three and polls the rest', async () => {
    const { streams, factory } = fakeStreams()
    const fetchMock = stubJobFetch((id) => jsonResponse(wireJob(id)))
    const dispatch = vi.fn<(action: JobsAction) => void>()

    renderHook(() =>
      useJobLiveUpdates(FIVE, dispatch, { createEventSource: factory }),
    )

    expect(streams.map((stream) => streamJobId(stream.url))).toEqual([
      'job_5',
      'job_4',
      'job_3',
    ])
    await tick(JOB_POLL_INTERVAL_MS)
    expect(polledIds(fetchMock)).toEqual(['job_2', 'job_1'])
  })

  it('forwards stream snapshots to dispatch', () => {
    const { streams, factory } = fakeStreams()
    const dispatch = vi.fn<(action: JobsAction) => void>()
    renderHook(() =>
      useJobLiveUpdates(FIVE, dispatch, { createEventSource: factory }),
    )

    act(() =>
      streamOf(streams, 'job_5')?.emitStatus(wireJob('job_5', 'running', 1)),
    )

    expect(dispatch).toHaveBeenCalledWith({
      type: 'snapshot',
      snapshot: {
        jobId: 'job_5',
        status: 'running',
        progress: 1,
        createdAt: '2026-12-11T10:00:00Z',
        error: null,
      },
    })
  })

  it('a stream error moves that job to polling and frees its slot', async () => {
    const { streams, factory } = fakeStreams()
    const fetchMock = stubJobFetch((id) => jsonResponse(wireJob(id)))
    const dispatch = vi.fn<(action: JobsAction) => void>()
    renderHook(() =>
      useJobLiveUpdates(FIVE, dispatch, { createEventSource: factory }),
    )

    act(() => streamOf(streams, 'job_5')?.emitError())

    expect(streamOf(streams, 'job_5')?.closed).toBe(true)
    expect(streamOf(streams, 'job_2')?.closed).toBe(false)
    await tick(JOB_POLL_INTERVAL_MS)
    expect(polledIds(fetchMock)).toEqual(['job_5', 'job_1'])
  })

  it('does not stream or poll finished or gone jobs', async () => {
    const { streams, factory } = fakeStreams()
    const fetchMock = stubJobFetch((id) => jsonResponse(wireJob(id)))
    const jobs: TrackedJob[] = [
      trackedJob({ jobId: 'job_done', status: 'done' }),
      trackedJob({ jobId: 'job_gone', serverState: 'gone' }),
    ]
    renderHook(() =>
      useJobLiveUpdates(jobs, vi.fn(), { createEventSource: factory }),
    )

    await tick(JOB_POLL_INTERVAL_MS)

    expect(streams).toHaveLength(0)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('resumes hydrated active jobs at once and stops everything on unmount', async () => {
    const { streams, factory } = fakeStreams()
    const fetchMock = stubJobFetch((id) => jsonResponse(wireJob(id)))
    const { unmount } = renderHook(() =>
      useJobLiveUpdates(FIVE.slice(0, 4), vi.fn(), {
        createEventSource: factory,
      }),
    )

    expect(streams).toHaveLength(3)
    unmount()
    await tick(JOB_POLL_INTERVAL_MS * 2)

    expect(streams.every((stream) => stream.closed)).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
