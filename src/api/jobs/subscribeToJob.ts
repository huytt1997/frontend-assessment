import { getEnv } from '@/config/env'
import { isTerminalStatus } from '@/lib/jobs/jobStatus'
import { jobWireSchema, type JobSnapshot } from '@/types/jobs'
import { toJobSnapshot } from './jobsApi'

// The backend names every status event `status`; its data is the job JSON (D-07).
export const JOB_STATUS_EVENT = 'status'

// The part of EventSource the subscription uses, so a test can supply a fake.
export type JobEventSource = {
  addEventListener(type: string, listener: (event: Event) => void): void
  close(): void
}

export type EventSourceFactory = (url: string) => JobEventSource

export type JobStreamHandlers = {
  onSnapshot: (snapshot: JobSnapshot) => void
  // Called once when the stream cannot be trusted; the caller falls back to polling.
  onFailure: () => void
}

const defaultEventSource: EventSourceFactory = (url) => new EventSource(url)

// Streams one job's status events. A terminal snapshot closes the stream. Invalid data or a
// stream error closes it and reports a failure, so the job is polled for the rest of the session.
// Returns the function that closes the stream; after it runs no handler is called.
export function subscribeToJob(
  jobId: string,
  handlers: JobStreamHandlers,
  createEventSource: EventSourceFactory = defaultEventSource,
): () => void {
  const url = `${getEnv().apiBaseUrl}/api/jobs/${encodeURIComponent(jobId)}/events`
  const source = createEventSource(url)
  let open = true
  const close = () => {
    if (!open) return
    open = false
    source.close()
  }

  source.addEventListener(JOB_STATUS_EVENT, (event) => {
    if (!open) return
    const snapshot = parseSnapshot(event)
    if (snapshot === null) {
      close()
      handlers.onFailure()
      return
    }
    handlers.onSnapshot(snapshot)
    if (isTerminalStatus(snapshot.status)) close()
  })
  source.addEventListener('error', () => {
    if (!open) return
    close()
    handlers.onFailure()
  })

  return close
}

// Returns null for anything that is not a valid job event, so the caller can fall back.
function parseSnapshot(event: Event): JobSnapshot | null {
  if (!(event instanceof MessageEvent) || typeof event.data !== 'string') {
    return null
  }
  let json: unknown
  try {
    json = JSON.parse(event.data)
  } catch {
    return null
  }
  const parsed = jobWireSchema.safeParse(json)
  return parsed.success ? toJobSnapshot(parsed.data) : null
}

// The browser EventSource, or null where the platform has none (jsdom): every job is then polled.
export const browserEventSourceFactory: EventSourceFactory | null =
  typeof EventSource === 'undefined' ? null : (url) => new EventSource(url)
