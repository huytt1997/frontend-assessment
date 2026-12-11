const BLOB_URL_PREFIX = 'blob:'

export function createObjectUrl(blob: Blob): string {
  return URL.createObjectURL(blob)
}

// Revokes only blob: URLs. Other URLs (http, data, ...) were not created here.
export function revokeObjectUrl(url: string): void {
  if (url.startsWith(BLOB_URL_PREFIX)) {
    URL.revokeObjectURL(url)
  }
}
