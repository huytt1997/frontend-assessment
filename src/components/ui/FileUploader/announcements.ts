import { assertNever } from '@/lib/assertNever'
import type { UploadItem, UploadStatus } from '@/hooks/uploadQueueReducer'

const FALLBACK_FAILURE_TEXT = 'Upload failed.'

// Announcement for an item that just finished, or null while it is still
// queued or uploading. Progress ticks never produce a message.
export function finishMessage(item: UploadItem): string | null {
  const name = item.file.name
  switch (item.status) {
    case 'success':
      return `${name}: Uploaded`
    case 'error':
      return `${name}: Failed: ${item.error ?? FALLBACK_FAILURE_TEXT}`
    case 'canceled':
      return `${name}: Canceled`
    case 'queued':
    case 'uploading':
      return null
    default:
      return assertNever(item.status)
  }
}

export type StatusDiff = {
  statuses: Map<string, UploadStatus>
  messages: string[]
}

// Compares each item with the status it had last time. Returns the new status
// map and one message per item that just moved into a finished state.
export function diffStatuses(
  previous: ReadonlyMap<string, UploadStatus>,
  items: readonly UploadItem[],
): StatusDiff {
  const statuses = new Map<string, UploadStatus>()
  const messages: string[] = []
  for (const item of items) {
    const before = previous.get(item.id)
    statuses.set(item.id, item.status)
    if (before !== undefined && before !== item.status) {
      const text = finishMessage(item)
      if (text) messages.push(text)
    }
  }
  return { statuses, messages }
}
