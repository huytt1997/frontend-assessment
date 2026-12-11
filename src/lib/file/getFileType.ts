import { categoryFromExtension, categoryFromMime } from './fileCategories'
import { getFileExtension } from './getFileExtension'
import type { FileCategory } from './types'

// A string input is a file name, so only its extension is used. Objects use
// their MIME type first and fall back to the extension when it is unknown.
export function getFileType(
  input: File | { name: string; type?: string } | string,
): FileCategory {
  const { name, type = '' } =
    typeof input === 'string' ? { name: input, type: '' } : input
  return (
    categoryFromMime(type) ??
    categoryFromExtension(getFileExtension(name)) ??
    'other'
  )
}
