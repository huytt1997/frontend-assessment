import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import type { UploadFn } from '@/api/uploadTypes'
import { useUploadQueue } from './useUploadQueue'

type Call = {
  file: File
  signal: AbortSignal
  progress: (fraction: number) => void
  resolve: () => void
  reject: (reason: unknown) => void
}

// Settled by hand; an abort rejects with `aborted`, like the real transport.
function controlledUpload() {
  const calls: Call[] = []
  const upload: UploadFn = (file, { signal, onProgress }) =>
    new Promise<void>((resolve, reject) => {
      signal.addEventListener('abort', () => {
        reject(new ApiError('aborted', '/api/files', 'Upload was canceled.'))
      })
      calls.push({
        file,
        signal,
        progress: onProgress,
        resolve: () => resolve(),
        reject,
      })
    })
  return { upload, calls }
}

function sequentialIds() {
  let next = 0
  return () => `item-${++next}`
}

function mountQueue(concurrency?: number) {
  const { upload, calls } = controlledUpload()
  const hook = renderHook(() =>
    useUploadQueue({ upload, concurrency, createId: sequentialIds() }),
  )
  return { ...hook, calls }
}

const file = (name: string) => new File(['x'], name)

describe('useUploadQueue', () => {
  it('respects concurrency and starts the next queued upload when one finishes', async () => {
    const { result, calls } = mountQueue(2)

    act(() => result.current.addFiles([file('a'), file('b'), file('c')]))
    expect(calls.map((call) => call.file.name)).toEqual(['a', 'b'])
    expect(result.current.items.map((item) => item.status)).toEqual([
      'uploading',
      'uploading',
      'queued',
    ])

    await act(async () => calls[0].resolve())
    expect(calls.map((call) => call.file.name)).toEqual(['a', 'b', 'c'])
    expect(result.current.items[2].status).toBe('uploading')
  })

  it('tracks progress to success', async () => {
    const { result, calls } = mountQueue()

    act(() => result.current.addFiles([file('a')]))
    act(() => calls[0].progress(0.5))
    expect(result.current.items[0]).toMatchObject({
      status: 'uploading',
      progress: 0.5,
    })

    await act(async () => calls[0].resolve())
    expect(result.current.items[0]).toMatchObject({ status: 'success' })
  })

  it('cancels without error and aborts the in-flight upload', async () => {
    const { result, calls } = mountQueue()

    act(() => result.current.addFiles([file('a')]))
    await act(async () => result.current.cancel(result.current.items[0].id))

    expect(calls[0].signal.aborted).toBe(true)
    expect(result.current.items[0]).toMatchObject({ status: 'canceled' })
    expect(result.current.items[0].error).toBeUndefined()
  })

  it('ignores a canceled run that settles after its retry started', async () => {
    const { result, calls } = mountQueue()

    act(() => result.current.addFiles([file('a')]))
    const id = result.current.items[0].id
    act(() => {
      result.current.cancel(id)
      result.current.retry(id)
    })
    await act(async () => {})

    expect(calls).toHaveLength(2)
    expect(result.current.items[0]).toMatchObject({ status: 'uploading' })
  })

  it('retries failed and canceled items by uploading them again', async () => {
    const { result, calls } = mountQueue()

    act(() => result.current.addFiles([file('a')]))
    const id = result.current.items[0].id
    await act(async () =>
      calls[0].reject(new ApiError('network', '/api/files', 'Network error.')),
    )
    expect(result.current.items[0]).toMatchObject({
      status: 'error',
      error: 'Network error.',
    })

    act(() => result.current.retry(id))
    expect(calls).toHaveLength(2)
    expect(result.current.items[0].status).toBe('uploading')

    await act(async () => result.current.cancel(id))
    act(() => result.current.retry(id))
    expect(calls).toHaveLength(3)
    await act(async () => calls[2].resolve())
    expect(result.current.items[0].status).toBe('success')
  })

  it('removes finished items but keeps an upload in flight', async () => {
    const { result, calls } = mountQueue()

    act(() => result.current.addFiles([file('a'), file('b')]))
    const [first, second] = result.current.items.map((item) => item.id)
    await act(async () => calls[0].resolve())
    act(() => result.current.remove(first))
    act(() => result.current.remove(second))

    expect(result.current.items.map((item) => item.id)).toEqual([second])
  })

  it('aborts every in-flight upload on unmount', () => {
    const { result, unmount, calls } = mountQueue(2)

    act(() => result.current.addFiles([file('a'), file('b')]))
    unmount()

    expect(calls.map((call) => call.signal.aborted)).toEqual([true, true])
  })
})
