export type FileCategory =
  | 'image'
  | 'video'
  | 'audio'
  | 'pdf'
  | 'document'
  | 'spreadsheet'
  | 'archive'
  | 'text'
  | 'other'

export type FileValidationRules = {
  maxSizeBytes?: number
  // Entries are MIME types ('image/png'), wildcards ('image/*') or extensions ('.pdf').
  acceptedTypes?: readonly string[]
}

export type FileValidationFailure = 'empty' | 'too-large' | 'invalid-type'

export type FileValidationResult =
  { ok: true } | { ok: false; reason: FileValidationFailure; message: string }
