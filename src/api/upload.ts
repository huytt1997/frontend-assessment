import { ApiError, type ApiErrorInit, type ApiErrorKind } from './errors'
import type { UploadFn, XhrLike } from './uploadTypes'

const DEFAULT_FIELD_NAME = 'file'
const HTTP_SUCCESS_MIN = 200
const HTTP_SUCCESS_MAX = 299
const NETWORK_MESSAGE = 'Upload failed because of a network error.'
const TIMEOUT_MESSAGE = 'Upload timed out.'
const ABORTED_MESSAGE = 'Upload was canceled.'

export type XhrUploaderConfig = {
  url: string
  fieldName?: string
  headers?: Record<string, string>
  createXhr?: () => XhrLike
}

const isSuccessStatus = (status: number) =>
  status >= HTTP_SUCCESS_MIN && status <= HTTP_SUCCESS_MAX

// Uploads one file as a multipart POST. XMLHttpRequest is used because fetch
// cannot report upload progress. The raw XHR stays inside src/api/.
export function createXhrUploader(config: XhrUploaderConfig): UploadFn {
  const fieldName = config.fieldName ?? DEFAULT_FIELD_NAME
  const headers = config.headers ?? {}
  const createXhr = config.createXhr ?? (() => new XMLHttpRequest())

  return (file, { signal, onProgress }) =>
    new Promise<void>((resolve, reject) => {
      if (signal.aborted) {
        reject(new ApiError('aborted', config.url, ABORTED_MESSAGE))
        return
      }

      const xhr = createXhr()
      let settled = false

      // Settle exactly once, so a late event after cancel cannot reject or
      // resolve twice.
      const settle = (failure?: ApiError) => {
        if (settled) return
        settled = true
        signal.removeEventListener('abort', handleAbort)
        if (failure) reject(failure)
        else resolve()
      }
      const fail = (kind: ApiErrorKind, message: string, init?: ApiErrorInit) =>
        settle(new ApiError(kind, config.url, message, init))

      const handleAbort = () => {
        fail('aborted', ABORTED_MESSAGE)
        xhr.abort()
      }

      signal.addEventListener('abort', handleAbort, { once: true })

      xhr.upload.onprogress = (event) => {
        if (settled || !event.lengthComputable || event.total <= 0) return
        onProgress(event.loaded / event.total)
      }
      xhr.onload = () => {
        if (isSuccessStatus(xhr.status)) settle()
        else
          fail('http', `Upload failed with status ${xhr.status}.`, {
            status: xhr.status,
          })
      }
      xhr.onerror = () => fail('network', NETWORK_MESSAGE)
      xhr.ontimeout = () => fail('timeout', TIMEOUT_MESSAGE)
      xhr.onabort = () => fail('aborted', ABORTED_MESSAGE)

      const body = new FormData()
      body.append(fieldName, file)
      xhr.open('POST', config.url)
      for (const [name, value] of Object.entries(headers)) {
        xhr.setRequestHeader(name, value)
      }
      xhr.send(body)
    })
}
