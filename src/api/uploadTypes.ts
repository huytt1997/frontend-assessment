// The subset of XMLHttpRequest the uploader uses. Kept structural so tests can
// pass a deterministic double without casting.
export type XhrLike = {
  readonly status: number
  upload: { onprogress: ((event: ProgressEvent) => void) | null }
  onload: ((event: ProgressEvent) => void) | null
  onerror: ((event: ProgressEvent) => void) | null
  ontimeout: ((event: ProgressEvent) => void) | null
  onabort: ((event: ProgressEvent) => void) | null
  open(method: string, url: string): void
  setRequestHeader(name: string, value: string): void
  send(body: FormData): void
  abort(): void
}

export type UploadOptions = {
  signal: AbortSignal
  // Receives a fraction in [0, 1] as the bytes are sent.
  onProgress: (fraction: number) => void
}

// Transport-agnostic: resolves when the file is accepted, rejects with an
// ApiError otherwise. Any backend can be wired in by implementing this type.
export type UploadFn = (file: File, options: UploadOptions) => Promise<void>
