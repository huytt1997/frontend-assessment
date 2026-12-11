import { createObjectUrl, revokeObjectUrl } from './objectUrl'

// The browser may still need a blob URL until the click is dispatched, so the
// revoke is deferred to the next macrotask rather than run inline.
const REVOKE_DELAY_MS = 0

// Triggers a browser download. A Blob is wrapped in a temporary object URL that
// is revoked afterwards; a string is used as the URL as-is and never revoked.
export function downloadFile(source: Blob | string, filename: string): void {
  const isBlob = typeof source !== 'string'
  const url = typeof source === 'string' ? source : createObjectUrl(source)

  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()

  if (isBlob) {
    setTimeout(() => revokeObjectUrl(url), REVOKE_DELAY_MS)
  }
}
