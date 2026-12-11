import { useEffect, useRef, useState } from 'react'
import { preloadImage } from '@/lib/preloadImage'
import type { FrameLoadState } from './spinMath'

// Frames load 4 at a time, so the 6-connection budget per host is never used up (D-10).
export const FRAME_PRELOAD_CONCURRENCY = 4
const URL_SEPARATOR = '\n'

export type FramePreloader = {
  states: FrameLoadState[]
  loadedCount: number
  failedCount: number
  retryFailed: () => void
}

type Snapshot = { key: string; states: FrameLoadState[] }
type Queue = { retry: () => void; cancel: () => void }
type Loader = (url: string) => Promise<void>

// Loads frames in list order, at most FRAME_PRELOAD_CONCURRENCY at once. `publish` receives a
// copy of the states after each settled load. After cancel(), nothing is published or started.
function startQueue(
  urls: readonly string[],
  loadFrame: Loader,
  publish: (states: FrameLoadState[]) => void,
): Queue {
  const states: FrameLoadState[] = urls.map(() => 'pending')
  const waiting = urls.map((_, index) => index)
  let inFlight = 0
  let active = true

  const pump = () => {
    while (
      active &&
      inFlight < FRAME_PRELOAD_CONCURRENCY &&
      waiting.length > 0
    ) {
      const index = waiting.shift() ?? 0
      inFlight += 1
      // The Promise executor turns a synchronous throw from the loader into a rejection.
      new Promise<void>((resolve) => {
        resolve(loadFrame(urls[index] ?? ''))
      }).then(
        () => {
          settle(index, 'loaded')
        },
        () => {
          settle(index, 'failed')
        },
      )
    }
  }

  const settle = (index: number, state: FrameLoadState) => {
    if (!active) return
    inFlight -= 1
    states[index] = state
    publish([...states])
    pump()
  }

  pump()
  return {
    retry: () => {
      if (!active) return
      states.forEach((state, index) => {
        if (state !== 'failed') return
        states[index] = 'pending'
        waiting.push(index)
      })
      publish([...states])
      pump()
    },
    cancel: () => {
      active = false
    },
  }
}

// Preloads a frame list for the viewer. `urls` is compared by content, so a new array with
// the same urls does not restart loading. A different list resets the states, and results
// from the old list are dropped. The loader is read when the list or the loader changes, so
// pass a stable function.
export function useFramePreloader(
  urls: readonly string[],
  loadFrame: Loader = preloadImage,
): FramePreloader {
  const key = urls.join(URL_SEPARATOR)
  const [snapshot, setSnapshot] = useState<Snapshot>({ key: '', states: [] })
  const queueRef = useRef<Queue | null>(null)

  useEffect(() => {
    const list = key === '' ? [] : key.split(URL_SEPARATOR)
    const queue = startQueue(list, loadFrame, (states) => {
      setSnapshot({ key, states })
    })
    queueRef.current = queue
    return () => {
      queue.cancel()
      if (queueRef.current === queue) queueRef.current = null
    }
  }, [key, loadFrame])

  // Until the effect has published for this list, every frame of it is still pending.
  const states: FrameLoadState[] =
    snapshot.key === key
      ? snapshot.states
      : urls.map((): FrameLoadState => 'pending')

  return {
    states,
    loadedCount: states.filter((state) => state === 'loaded').length,
    failedCount: states.filter((state) => state === 'failed').length,
    retryFailed: () => {
      queueRef.current?.retry()
    },
  }
}
