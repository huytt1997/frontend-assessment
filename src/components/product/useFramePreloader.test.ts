import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  FRAME_PRELOAD_CONCURRENCY,
  useFramePreloader,
} from './useFramePreloader'
import { controllableLoader, frameUrls, settle } from './frameLoaderDoubles'

describe('useFramePreloader', () => {
  it('loads frame 0 first with concurrency 4', () => {
    const list = frameUrls('ast_00007', 10)
    const { loader } = controllableLoader()

    renderHook(() => useFramePreloader(list, loader))

    expect(loader.mock.calls.map(([url]) => url)).toEqual(
      list.slice(0, FRAME_PRELOAD_CONCURRENCY),
    )
  })

  it('starts the next frame as one settles and never has more than 4 in flight', async () => {
    const list = frameUrls('ast_00007', 10)
    const { loader, open } = controllableLoader()
    renderHook(() => useFramePreloader(list, loader))

    await act(async () => {
      settle(open, list[0] ?? '', 'loaded')
    })

    expect(loader).toHaveBeenCalledTimes(FRAME_PRELOAD_CONCURRENCY + 1)
    expect(loader).toHaveBeenLastCalledWith(list[FRAME_PRELOAD_CONCURRENCY])
    expect(open).toHaveLength(FRAME_PRELOAD_CONCURRENCY)
  })

  it('counts loaded and failed frames and reports their states', async () => {
    const list = frameUrls('ast_00007', 3)
    const { loader, open } = controllableLoader()
    const { result } = renderHook(() => useFramePreloader(list, loader))

    await act(async () => {
      settle(open, list[0] ?? '', 'loaded')
      settle(open, list[1] ?? '', 'failed')
    })

    expect(result.current.states).toEqual(['loaded', 'failed', 'pending'])
    expect(result.current.loadedCount).toBe(1)
    expect(result.current.failedCount).toBe(1)
  })

  it('retryFailed reloads failed frames only', async () => {
    const list = frameUrls('ast_00007', 4)
    const failing = new Set([list[1], list[2]])
    const loader = vi.fn(async (url: string) => {
      if (failing.has(url)) throw new Error('network')
    })
    const { result } = renderHook(() => useFramePreloader(list, loader))
    await waitFor(() => {
      expect(result.current.states.some((state) => state === 'pending')).toBe(
        false,
      )
    })
    expect(result.current.failedCount).toBe(2)
    loader.mockClear()
    failing.clear()

    act(() => {
      result.current.retryFailed()
    })

    // failedCount drops to 0 as soon as the retry starts, so wait for the loads to finish.
    await waitFor(() => {
      expect(result.current.loadedCount).toBe(4)
    })
    expect(loader.mock.calls.map(([url]) => url)).toEqual([list[1], list[2]])
    expect(result.current.failedCount).toBe(0)
  })

  it('stops after unmount', async () => {
    const list = frameUrls('ast_00007', 10)
    const { loader, open } = controllableLoader()
    const { unmount } = renderHook(() => useFramePreloader(list, loader))

    unmount()
    await act(async () => {
      for (const request of [...open]) request.resolve()
    })

    expect(loader).toHaveBeenCalledTimes(FRAME_PRELOAD_CONCURRENCY)
  })

  it('resets when urls change and ignores results from the old list', async () => {
    const first = frameUrls('ast_00007', 3)
    const second = frameUrls('ast_00008', 2)
    const { loader, open } = controllableLoader()
    const { result, rerender } = renderHook(
      ({ list }: { list: string[] }) => useFramePreloader(list, loader),
      { initialProps: { list: first } },
    )
    await act(async () => {
      settle(open, first[0] ?? '', 'loaded')
    })

    const callsBeforeChange = loader.mock.calls.length
    rerender({ list: second })
    await act(async () => {
      settle(open, first[1] ?? '', 'loaded')
      settle(open, first[2] ?? '', 'loaded')
    })

    expect(
      loader.mock.calls.slice(callsBeforeChange).map(([url]) => url),
    ).toEqual(second)
    expect(result.current.states).toEqual(['pending', 'pending'])
    expect(result.current.loadedCount).toBe(0)
  })

  it('does not restart loading when the same urls arrive in a new array', () => {
    const { loader } = controllableLoader()
    const { rerender } = renderHook(
      ({ list }: { list: string[] }) => useFramePreloader(list, loader),
      { initialProps: { list: frameUrls('ast_00007', 3) } },
    )

    rerender({ list: frameUrls('ast_00007', 3) })

    expect(loader).toHaveBeenCalledTimes(3)
  })

  it('has no frames and loads nothing for an empty list', () => {
    const { loader } = controllableLoader()

    const { result } = renderHook(() => useFramePreloader([], loader))

    expect(result.current.states).toEqual([])
    expect(loader).not.toHaveBeenCalled()
  })
})
