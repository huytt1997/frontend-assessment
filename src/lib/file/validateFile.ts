import { formatFileSize } from '@/lib/format'
import { getFileExtension } from './getFileExtension'
import type { FileValidationResult, FileValidationRules } from './types'

const WILDCARD_SUFFIX = '/*'
const EXTENSION_PREFIX = '.'

// Checks a file against optional rules. Rules that are not given do not restrict.
export function validateFile(
  file: File,
  rules: FileValidationRules,
): FileValidationResult {
  if (file.size === 0) {
    return { ok: false, reason: 'empty', message: 'File is empty.' }
  }
  if (!matchesAcceptedTypes(file, rules.acceptedTypes)) {
    return {
      ok: false,
      reason: 'invalid-type',
      message: 'File type is not accepted.',
    }
  }
  if (rules.maxSizeBytes !== undefined && file.size > rules.maxSizeBytes) {
    return {
      ok: false,
      reason: 'too-large',
      message: `File exceeds ${formatFileSize(rules.maxSizeBytes)}.`,
    }
  }
  return { ok: true }
}

function matchesAcceptedTypes(
  file: File,
  accepted: readonly string[] | undefined,
): boolean {
  if (!accepted || accepted.length === 0) return true
  const mime = file.type.toLowerCase()
  const extension = getFileExtension(file.name)
  return accepted.some((entry) => {
    const rule = entry.toLowerCase()
    if (rule.startsWith(EXTENSION_PREFIX)) {
      return extension === rule.slice(EXTENSION_PREFIX.length)
    }
    // Keep the trailing slash so 'image/*' does not match 'imagex/foo'.
    if (rule.endsWith(WILDCARD_SUFFIX)) {
      return mime.startsWith(rule.slice(0, -1))
    }
    return mime === rule
  })
}
