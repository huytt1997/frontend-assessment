import { assertNever } from '@/lib/assertNever'

export type UploadStatus =
  'queued' | 'uploading' | 'success' | 'error' | 'canceled'

export type UploadItem = {
  id: string
  file: File
  status: UploadStatus
  // Fraction in [0, 1].
  progress: number
  error?: string
}

export type UploadAction =
  | { type: 'added'; items: UploadItem[] }
  | { type: 'started'; id: string }
  | { type: 'progressed'; id: string; fraction: number }
  | { type: 'succeeded'; id: string }
  | { type: 'failed'; id: string; error: string }
  | { type: 'canceled'; id: string }
  | { type: 'retried'; id: string }
  | { type: 'removed'; id: string }

const MIN_PROGRESS = 0
const MAX_PROGRESS = 1
const FINISHED: readonly UploadStatus[] = ['success', 'error', 'canceled']

const clamp = (value: number) =>
  Math.min(MAX_PROGRESS, Math.max(MIN_PROGRESS, value))

// Pure state machine for the queue. Actions on unknown ids, or that are not
// valid from the item's current status, leave the list unchanged. So a late
// progress event after cancel cannot flip the item back to uploading.
export function uploadQueueReducer(
  items: UploadItem[],
  action: UploadAction,
): UploadItem[] {
  if (action.type === 'added') {
    const fresh = action.items.map((next) => ({
      ...next,
      status: 'queued' as const,
      progress: MIN_PROGRESS,
      error: undefined,
    }))
    return [...items, ...fresh]
  }

  const target = items.find((candidate) => candidate.id === action.id)
  if (!target) return items

  const update = (patch: Partial<UploadItem>) =>
    items.map((candidate) =>
      candidate.id === action.id ? { ...candidate, ...patch } : candidate,
    )

  switch (action.type) {
    case 'started':
      return target.status === 'queued'
        ? update({ status: 'uploading' })
        : items
    case 'progressed':
      return target.status === 'uploading'
        ? update({ progress: clamp(action.fraction) })
        : items
    case 'succeeded':
      return target.status === 'uploading'
        ? update({
            status: 'success',
            progress: MAX_PROGRESS,
            error: undefined,
          })
        : items
    case 'failed':
      return target.status === 'uploading'
        ? update({ status: 'error', error: action.error })
        : items
    case 'canceled':
      return target.status === 'queued' || target.status === 'uploading'
        ? update({ status: 'canceled' })
        : items
    case 'retried':
      return target.status === 'error' || target.status === 'canceled'
        ? update({ status: 'queued', progress: MIN_PROGRESS, error: undefined })
        : items
    case 'removed':
      return FINISHED.includes(target.status)
        ? items.filter((candidate) => candidate.id !== action.id)
        : items
    default:
      return assertNever(action)
  }
}
