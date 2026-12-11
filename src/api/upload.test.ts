import { describe, expect, it } from 'vitest'
import { ApiError } from './errors'
import { createXhrUploader } from './upload'
import type { XhrLike } from './uploadTypes'

type Handler = ((event: ProgressEvent) => void) | null
const event = (type: string, init?: ProgressEventInit) =>
  new ProgressEvent(type, init)

// Deterministic XMLHttpRequest stand-in: each test fires every event itself.
class FakeXhr implements XhrLike {
  method = ''
  url = ''
  body: FormData | null = null
  headers: Record<string, string> = {}
  aborted = false
  status = 0
  upload: { onprogress: Handler } = { onprogress: null }
  onload: Handler = null
  onerror: Handler = null
  ontimeout: Handler = null
  onabort: Handler = null

  open(method: string, url: string) {
    this.method = method
    this.url = url
  }
  setRequestHeader(name: string, value: string) {
    this.headers[name] = value
  }
  send(body: FormData) {
    this.body = body
  }
  abort() {
    this.aborted = true
    this.onabort?.(event('abort'))
  }
  // Responds with `status`, or fires `type` on the named handler.
  fire(on: 'load' | 'error' | 'timeout', status?: number) {
    if (status !== undefined) this.status = status
    const handlers: Record<typeof on, Handler> = {
      load: this.onload,
      error: this.onerror,
      timeout: this.ontimeout,
    }
    handlers[on]?.(event(on))
  }
}

type SetupOptions = { fieldName?: string; headers?: Record<string, string> }

function setup(options: SetupOptions = {}) {
  const instances: FakeXhr[] = []
  const uploader = createXhrUploader({
    url: '/api/files',
    ...options,
    createXhr: () => {
      const xhr = new FakeXhr()
      instances.push(xhr)
      return xhr
    },
  })
  const controller = new AbortController()
  const progress: number[] = []
  const run = (file: File) =>
    uploader(file, {
      signal: controller.signal,
      onProgress: (fraction) => progress.push(fraction),
    })
  return { instances, controller, progress, run }
}

const sample = () => new File(['x'], 'x.bin')

describe('createXhrUploader', () => {
  it('posts form data and reports progress', async () => {
    const { instances, progress, run } = setup()
    const file = new File(['hello'], 'hello.txt', { type: 'text/plain' })

    const done = run(file)
    const xhr = instances[0]
    expect(xhr.method).toBe('POST')
    expect(xhr.url).toBe('/api/files')
    expect(xhr.body?.get('file')).toBe(file)

    xhr.upload.onprogress?.(
      event('progress', { lengthComputable: true, loaded: 25, total: 100 }),
    )
    xhr.upload.onprogress?.(
      event('progress', { lengthComputable: true, loaded: 100, total: 100 }),
    )
    expect(progress).toEqual([0.25, 1])

    xhr.fire('load', 200)
    await expect(done).resolves.toBeUndefined()
  })

  it('ignores progress when the total size is unknown', () => {
    const { instances, progress, run } = setup()
    run(sample())
    instances[0].upload.onprogress?.(
      event('progress', { lengthComputable: false, loaded: 10 }),
    )
    expect(progress).toEqual([])
  })

  it('uses the configured field name and headers', () => {
    const { instances, run } = setup({
      fieldName: 'document',
      headers: { Authorization: 'Bearer test-token' },
    })
    const file = sample()
    run(file)
    expect(instances[0].body?.get('document')).toBe(file)
    expect(instances[0].headers).toEqual({ Authorization: 'Bearer test-token' })
  })

  it.each([
    ['http', 'load', 500, { status: 500 }],
    ['network', 'error', undefined, {}],
    ['timeout', 'timeout', undefined, {}],
  ] as const)(
    'maps a %s failure to an ApiError',
    async (kind, on, status, extra) => {
      const { instances, run } = setup()
      const failure = run(sample()).catch((error: unknown) => error)
      instances[0].fire(on, status)
      const error = await failure
      expect(error).toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ kind, url: '/api/files', ...extra })
    },
  )

  it('aborts via signal, ignores late responses, and skips aborted starts', async () => {
    const { instances, controller, run } = setup()
    const failure = run(sample()).catch((error: unknown) => error)
    controller.abort()
    expect(await failure).toMatchObject({ kind: 'aborted' })
    expect(instances[0].aborted).toBe(true)
    instances[0].fire('load', 200)
    instances[0].fire('error')
    await expect(run(sample())).rejects.toMatchObject({ kind: 'aborted' })
    expect(instances).toHaveLength(1)
  })
})
