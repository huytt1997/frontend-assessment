import type { FileCategory } from './types'

// Exact MIME types. Checked before the broad prefixes below, so 'text/csv' is a spreadsheet.
const MIME_CATEGORIES = new Map<string, FileCategory>([
  ['application/pdf', 'pdf'],
  ['application/msword', 'document'],
  [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'document',
  ],
  ['application/vnd.oasis.opendocument.text', 'document'],
  ['application/vnd.ms-excel', 'spreadsheet'],
  [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'spreadsheet',
  ],
  ['application/vnd.oasis.opendocument.spreadsheet', 'spreadsheet'],
  ['text/csv', 'spreadsheet'],
  ['application/zip', 'archive'],
  ['application/x-zip-compressed', 'archive'],
  ['application/gzip', 'archive'],
  ['application/x-gzip', 'archive'],
  ['application/x-tar', 'archive'],
  ['application/x-7z-compressed', 'archive'],
  ['application/vnd.rar', 'archive'],
  ['application/x-rar-compressed', 'archive'],
  ['application/json', 'text'],
  ['text/markdown', 'text'],
])

const MIME_PREFIXES: ReadonlyArray<readonly [string, FileCategory]> = [
  ['image/', 'image'],
  ['video/', 'video'],
  ['audio/', 'audio'],
  ['text/', 'text'],
]

const EXTENSION_CATEGORIES = new Map<string, FileCategory>([
  ['pdf', 'pdf'],
  ['doc', 'document'],
  ['docx', 'document'],
  ['odt', 'document'],
  ['rtf', 'document'],
  ['xls', 'spreadsheet'],
  ['xlsx', 'spreadsheet'],
  ['ods', 'spreadsheet'],
  ['csv', 'spreadsheet'],
  ['zip', 'archive'],
  ['gz', 'archive'],
  ['tgz', 'archive'],
  ['tar', 'archive'],
  ['7z', 'archive'],
  ['rar', 'archive'],
  ['txt', 'text'],
  ['md', 'text'],
  ['json', 'text'],
  ['png', 'image'],
  ['jpg', 'image'],
  ['jpeg', 'image'],
  ['gif', 'image'],
  ['webp', 'image'],
  ['svg', 'image'],
  ['bmp', 'image'],
  ['mp4', 'video'],
  ['webm', 'video'],
  ['mov', 'video'],
  ['mp3', 'audio'],
  ['wav', 'audio'],
  ['ogg', 'audio'],
  ['m4a', 'audio'],
  ['flac', 'audio'],
])

export function categoryFromMime(mime: string): FileCategory | null {
  const type = mime.toLowerCase()
  const exact = MIME_CATEGORIES.get(type)
  if (exact) return exact
  const prefixed = MIME_PREFIXES.find(([prefix]) => type.startsWith(prefix))
  return prefixed ? prefixed[1] : null
}

export function categoryFromExtension(extension: string): FileCategory | null {
  return EXTENSION_CATEGORIES.get(extension) ?? null
}
