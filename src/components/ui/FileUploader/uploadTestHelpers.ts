import { fireEvent, screen } from '@testing-library/react'
import { ApiError } from '@/api/errors'
import type { UploadFn } from '@/api/uploadTypes'

export type Pending = {
  file: File
  progress: (fraction: number) => void
  resolve: () => void
  reject: (reason: unknown) => void
}

// Settles each upload by hand. An abort rejects with `aborted`, as the real
// transport does, so tests never depend on timers or the network.
export function controlledUpload() {
  const pending: Pending[] = []
  const upload: UploadFn = (file, { signal, onProgress }) =>
    new Promise<void>((resolve, reject) => {
      signal.addEventListener('abort', () => {
        reject(new ApiError('aborted', '/api/files', 'Upload was canceled.'))
      })
      pending.push({
        file,
        progress: onProgress,
        resolve: () => resolve(),
        reject,
      })
    })
  return { upload, pending }
}

export function makeFile(name: string, size = 3): File {
  return new File(['x'.repeat(size)], name, { type: 'text/plain' })
}

export function dropFiles(files: File[]) {
  fireEvent.drop(screen.getByRole('region', { name: 'Upload files' }), {
    dataTransfer: { files, types: ['Files'] },
  })
}
