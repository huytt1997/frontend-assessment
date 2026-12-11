// How often a job that is not streamed over SSE is polled (D-07).
export const JOB_POLL_INTERVAL_MS = 5000

// What the UI shows when live updates are impaired. `retryAt` is an epoch time in milliseconds.
export type JobSyncIssue =
  { kind: 'rate-limited'; retryAt: number } | { kind: 'unreachable' }

// The result of one poll tick over several jobs.
export type PollOutcome =
  | { kind: 'ok' }
  | { kind: 'aborted' }
  | { kind: 'rate-limited'; retryAfterMs: number }
  | { kind: 'unreachable' }
