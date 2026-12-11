import type { JobStatus } from '@/types/jobs'

// Statuses after which a job no longer changes on the server.
export const TERMINAL_JOB_STATUSES: readonly JobStatus[] = [
  'done',
  'failed',
  'cancelled',
]

export function isTerminalStatus(status: JobStatus): boolean {
  return TERMINAL_JOB_STATUSES.includes(status)
}
