import { useState } from 'react'
import type { UploadItem, UploadStatus } from '@/hooks/uploadQueueReducer'
import { diffStatuses } from './announcements'

type Tracker = {
  items: readonly UploadItem[]
  statuses: ReadonlyMap<string, UploadStatus>
  message: string
}

const EMPTY_TRACKER: Tracker = { items: [], statuses: new Map(), message: '' }

// Returns the text for the live region. It changes only when an item moves
// into success, error or canceled, so each finish is announced once and
// progress ticks stay silent. The diff runs during render, when the items
// array changes, so no effect has to set state.
export function useUploadAnnouncements(items: readonly UploadItem[]): string {
  const [tracker, setTracker] = useState<Tracker>(EMPTY_TRACKER)

  if (tracker.items !== items) {
    const diff = diffStatuses(tracker.statuses, items)
    setTracker({
      items,
      statuses: diff.statuses,
      message:
        diff.messages.length > 0 ? diff.messages.join(' ') : tracker.message,
    })
  }

  return tracker.message
}
