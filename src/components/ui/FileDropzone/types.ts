import type { FileValidationResult } from '@/lib/file'

// A file the dropzone refused, with the validation reason and its message.
export type FileRejection = {
  file: File
  reason: Extract<FileValidationResult, { ok: false }>['reason']
  message: string
}
