import {
  validateFile,
  type FileValidationResult,
  type FileValidationRules,
} from '@/lib/file'
import type { FileRejection } from './types'

const SINGLE_FILE_COUNT = 1

export type PartitionedFiles = {
  accepted: File[]
  rejections: FileRejection[]
}

// Keeps only the first file when multiple is off, then validates each file.
// Rules that are not given do not restrict.
export function partitionFiles(
  files: readonly File[],
  multiple: boolean,
  rules?: FileValidationRules,
): PartitionedFiles {
  const candidates = multiple ? files : files.slice(0, SINGLE_FILE_COUNT)
  const accepted: File[] = []
  const rejections: FileRejection[] = []

  for (const file of candidates) {
    const result: FileValidationResult = rules
      ? validateFile(file, rules)
      : { ok: true }
    if (result.ok) {
      accepted.push(file)
    } else {
      rejections.push({ file, reason: result.reason, message: result.message })
    }
  }
  return { accepted, rejections }
}
