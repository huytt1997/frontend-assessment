import { ApiError } from '@/api/errors'
import type { UploadFn } from '@/api/uploadTypes'

// Demo transport for the showcase only: the app has no upload backend, so
// progress is simulated with timers. Files whose name contains FAIL_MARKER
// fail halfway, so retry can be shown. See docs/components/upload.md.
const FAIL_MARKER = 'fail'
const DEMO_URL = '/demo/upload'
const TICK_MS = 150
const TICKS = 8
const FAIL_TICK = TICKS / 2

export function createFakeUploadTransport(): UploadFn {
  return (file, { signal, onProgress }) =>
    new Promise<void>((resolve, reject) => {
      const shouldFail = file.name.toLowerCase().includes(FAIL_MARKER)
      let tick = 0

      const stop = () => {
        clearInterval(timer)
        signal.removeEventListener('abort', handleAbort)
      }
      const handleAbort = () => {
        stop()
        reject(new ApiError('aborted', DEMO_URL, 'Upload was canceled.'))
      }
      const timer = setInterval(() => {
        tick += 1
        onProgress(tick / TICKS)
        if (shouldFail && tick === FAIL_TICK) {
          stop()
          reject(new ApiError('network', DEMO_URL, 'Demo network error.'))
        } else if (tick >= TICKS) {
          stop()
          resolve()
        }
      }, TICK_MS)
      signal.addEventListener('abort', handleAbort, { once: true })
    })
}
