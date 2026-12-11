import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { isApiError } from '@/api/errors'
import type { UploadFn } from '@/api/uploadTypes'
import { uploadQueueReducer, type UploadItem } from './uploadQueueReducer'

export const DEFAULT_UPLOAD_CONCURRENCY = 3
const GENERIC_FAILURE_MESSAGE = 'Upload failed.'

export type UseUploadQueueOptions = {
  upload: UploadFn
  concurrency?: number
  createId?: () => string
  // Called once per successful upload, with the item in its success state.
  onComplete?: (item: UploadItem) => void
}

export type UseUploadQueueResult = {
  items: UploadItem[]
  addFiles: (files: File[]) => void
  cancel: (id: string) => void
  retry: (id: string) => void
  remove: (id: string) => void
  clearCompleted: () => void
}

const createCounterId = () => {
  let next = 0
  return () => `upload-${++next}`
}

const messageFor = (error: unknown) =>
  isApiError(error) ? error.message : GENERIC_FAILURE_MESSAGE

const isFinished = (item: UploadItem) =>
  item.status === 'success' ||
  item.status === 'error' ||
  item.status === 'canceled'

// Runs a queue of uploads with at most `concurrency` in flight. Each started
// upload owns one AbortController, kept in a ref so cancel and unmount can
// reach it.
export function useUploadQueue({
  upload,
  concurrency = DEFAULT_UPLOAD_CONCURRENCY,
  createId,
  onComplete,
}: UseUploadQueueOptions): UseUploadQueueResult {
  const [items, dispatch] = useReducer(uploadQueueReducer, [])
  const [nextId] = useState(() => createId ?? createCounterId())
  const controllers = useRef(new Map<string, AbortController>())

  // Events from an aborted run are dropped, so a canceled upload that rejects
  // later can never mark a retried item as failed.
  const start = useCallback(
    (item: UploadItem) => {
      const controller = new AbortController()
      const { id } = item
      controllers.current.set(id, controller)
      dispatch({ type: 'started', id })
      const isCurrent = () => !controller.signal.aborted
      // Release only this run's controller: a retry may already own the id.
      const release = () => {
        if (controllers.current.get(id) === controller) {
          controllers.current.delete(id)
        }
      }
      upload(item.file, {
        signal: controller.signal,
        onProgress: (fraction) => {
          if (isCurrent()) dispatch({ type: 'progressed', id, fraction })
        },
      }).then(
        () => {
          if (isCurrent()) {
            dispatch({ type: 'succeeded', id })
            onComplete?.({ ...item, status: 'success', progress: 1 })
          }
          release()
        },
        (error: unknown) => {
          if (isCurrent()) {
            dispatch({ type: 'failed', id, error: messageFor(error) })
          }
          release()
        },
      )
    },
    [upload, onComplete],
  )

  useEffect(() => {
    const slots = concurrency - controllers.current.size
    if (slots <= 0) return
    items
      .filter((item) => item.status === 'queued')
      .slice(0, slots)
      .forEach(start)
  }, [items, concurrency, start])

  useEffect(() => {
    const active = controllers.current
    return () => {
      active.forEach((controller) => controller.abort())
      active.clear()
    }
  }, [])

  const addFiles = useCallback(
    (files: File[]) => {
      dispatch({
        type: 'added',
        items: files.map((file) => ({
          id: nextId(),
          file,
          status: 'queued',
          progress: 0,
        })),
      })
    },
    [nextId],
  )

  const cancel = useCallback((id: string) => {
    dispatch({ type: 'canceled', id })
    controllers.current.get(id)?.abort()
  }, [])

  const retry = useCallback((id: string) => {
    dispatch({ type: 'retried', id })
  }, [])

  const remove = useCallback((id: string) => {
    dispatch({ type: 'removed', id })
  }, [])

  const clearCompleted = useCallback(() => {
    items
      .filter(isFinished)
      .forEach((item) => dispatch({ type: 'removed', id: item.id }))
  }, [items])

  return { items, addFiles, cancel, retry, remove, clearCompleted }
}
