import type { Dispatch } from 'react'
import { planJobSync } from '@/lib/jobs/planJobSync'
import { assertNever } from '@/lib/assertNever'
import type { JobsAction, TrackedJob } from '@/types/jobs'
import {
  JOB_POLL_INTERVAL_MS,
  type JobSyncIssue,
  type PollOutcome,
} from './jobSyncTypes'
import { pollJobs } from './pollJobs'
import { subscribeToJob, type EventSourceFactory } from './subscribeToJob'

export type LiveJobSyncOptions = {
  dispatch: Dispatch<JobsAction>
  // null when the platform cannot stream: every active job is then polled.
  createEventSource: EventSourceFactory | null
  now: () => number
  onIssue: (issue: JobSyncIssue | null) => void
}

// Keeps the tracked jobs in step with the server: SSE for the newest MAX_JOB_STREAMS active jobs,
// polling for the rest (D-07). Plain TypeScript, not a hook, so it can be driven directly; the
// React hook starts it on mount and calls stop() on unmount.
export class LiveJobSync {
  private jobs: readonly TrackedJob[] = []
  private options: LiveJobSyncOptions | undefined
  private readonly streams = new Map<string, () => void>()
  private readonly streamFailed = new Set<string>()
  private timer: ReturnType<typeof setInterval> | undefined
  private controller: AbortController | undefined
  private pausedUntil = 0
  private polling = false

  start(options: LiveJobSyncOptions): void {
    this.stop()
    this.options = options
    this.controller = new AbortController()
    this.timer = setInterval(() => void this.pollTick(), JOB_POLL_INTERVAL_MS)
    this.syncStreams()
  }

  stop(): void {
    clearInterval(this.timer)
    this.timer = undefined
    this.controller?.abort()
    this.controller = undefined
    for (const close of this.streams.values()) close()
    this.streams.clear()
    this.options = undefined
  }

  setJobs(jobs: readonly TrackedJob[]): void {
    this.jobs = jobs
    this.syncStreams()
  }

  private syncStreams(): void {
    const options = this.options
    if (options === undefined) return
    const { stream } = planJobSync(this.jobs, this.excludedFromStreams(options))
    const wanted = new Set(stream)
    for (const [jobId, close] of this.streams) {
      if (!wanted.has(jobId)) {
        close()
        this.streams.delete(jobId)
      }
    }
    const factory = options.createEventSource
    if (factory === null) return
    for (const jobId of stream) {
      if (!this.streams.has(jobId)) this.open(jobId, options, factory)
    }
  }

  private open(
    jobId: string,
    options: LiveJobSyncOptions,
    factory: EventSourceFactory,
  ): void {
    const close = subscribeToJob(
      jobId,
      {
        onSnapshot: (snapshot) =>
          options.dispatch({ type: 'snapshot', snapshot }),
        onFailure: () => {
          this.streams.delete(jobId)
          this.streamFailed.add(jobId)
          this.syncStreams()
        },
      },
      factory,
    )
    this.streams.set(jobId, close)
  }

  private async pollTick(): Promise<void> {
    const options = this.options
    const controller = this.controller
    if (options === undefined || controller === undefined || this.polling)
      return
    if (options.now() < this.pausedUntil) return
    const { poll } = planJobSync(this.jobs, this.excludedFromStreams(options))
    if (poll.length === 0) return
    this.polling = true
    try {
      const outcome = await pollJobs(poll, options.dispatch, controller.signal)
      this.report(outcome, options)
    } finally {
      this.polling = false
    }
  }

  private report(outcome: PollOutcome, options: LiveJobSyncOptions): void {
    switch (outcome.kind) {
      case 'ok':
        options.onIssue(null)
        return
      case 'aborted':
        return
      case 'unreachable':
        options.onIssue({ kind: 'unreachable' })
        return
      case 'rate-limited':
        this.pausedUntil = options.now() + outcome.retryAfterMs
        options.onIssue({ kind: 'rate-limited', retryAt: this.pausedUntil })
        return
      default:
        return assertNever(outcome)
    }
  }

  // Without a stream factory no job can be streamed, so every job is excluded from the streams.
  private excludedFromStreams(
    options: LiveJobSyncOptions,
  ): ReadonlySet<string> {
    if (options.createEventSource !== null) return this.streamFailed
    return new Set(this.jobs.map((job) => job.jobId))
  }
}
