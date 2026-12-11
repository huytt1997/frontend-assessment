import { describe, expect, it, vi } from 'vitest'
import { subscribeToJob, type EventSourceFactory } from './subscribeToJob'

type Listener = (event: Event) => void

// A stand-in for the browser EventSource: the test emits events and reads the close state.
class FakeEventSource {
  readonly url: string
  closed = false
  private readonly listeners = new Map<string, Listener[]>()

  constructor(url: string) {
    this.url = url
  }

  addEventListener(type: string, listener: Listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener])
  }

  close() {
    this.closed = true
  }

  emit(type: string, event: Event) {
    for (const listener of this.listeners.get(type) ?? []) listener(event)
  }

  emitStatus(data: unknown) {
    this.emit(
      'status',
      new MessageEvent('status', {
        data: typeof data === 'string' ? data : JSON.stringify(data),
      }),
    )
  }
}

function setup() {
  const sources: FakeEventSource[] = []
  const createEventSource: EventSourceFactory = (url) => {
    const source = new FakeEventSource(url)
    sources.push(source)
    return source
  }
  const handlers = { onSnapshot: vi.fn(), onFailure: vi.fn() }
  const unsubscribe = subscribeToJob('job_1', handlers, createEventSource)
  const source = sources[0]
  if (source === undefined) throw new Error('no event source was created')
  return { source, handlers, unsubscribe, sources }
}

function wire(status: string, progress: number) {
  return {
    job_id: 'job_1',
    status,
    progress,
    created_at: '2026-12-11T10:00:00Z',
    error: null,
  }
}

describe('subscribeToJob', () => {
  it('opens the job events URL under the API base', () => {
    const { source } = setup()

    expect(source.url).toBe('http://localhost:8000/api/jobs/job_1/events')
  })

  it('forwards valid snapshots and closes on terminal', () => {
    const { source, handlers } = setup()

    source.emitStatus(wire('queued', 0))
    source.emitStatus(wire('running', 1))
    source.emitStatus(wire('done', 100))

    expect(handlers.onSnapshot.mock.calls.map(([s]) => s.status)).toEqual([
      'queued',
      'running',
      'done',
    ])
    expect(source.closed).toBe(true)
    expect(handlers.onFailure).not.toHaveBeenCalled()
  })

  it('falls back on invalid JSON data', () => {
    const { source, handlers } = setup()

    source.emitStatus('not json')

    expect(handlers.onSnapshot).not.toHaveBeenCalled()
    expect(handlers.onFailure).toHaveBeenCalledTimes(1)
    expect(source.closed).toBe(true)
  })

  it('falls back on data that fails the job schema', () => {
    const { source, handlers } = setup()

    source.emitStatus({ job_id: 'job_1', status: 'paused', progress: 5 })

    expect(handlers.onSnapshot).not.toHaveBeenCalled()
    expect(handlers.onFailure).toHaveBeenCalledTimes(1)
    expect(source.closed).toBe(true)
  })

  it('falls back on a stream error', () => {
    const { source, handlers } = setup()

    source.emit('error', new Event('error'))

    expect(handlers.onFailure).toHaveBeenCalledTimes(1)
    expect(source.closed).toBe(true)
  })

  it('stops delivering events after unsubscribe', () => {
    const { source, handlers, unsubscribe } = setup()

    unsubscribe()
    source.emitStatus(wire('running', 10))

    expect(source.closed).toBe(true)
    expect(handlers.onSnapshot).not.toHaveBeenCalled()
    expect(handlers.onFailure).not.toHaveBeenCalled()
  })
})
