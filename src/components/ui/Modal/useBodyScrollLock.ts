import { useEffect } from 'react'

const SCROLL_LOCKED = 'hidden'

// Number of open overlays holding the lock. Shared by every instance, so the
// value saved before the first lock is restored only when the last one releases,
// whatever order stacked overlays close in.
let lockCount = 0
let savedOverflow = ''

// Stops the page behind an open overlay from scrolling. The overflow value from
// before the first lock is restored when the last open overlay closes or unmounts.
export function useBodyScrollLock(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return
    if (lockCount === 0) {
      savedOverflow = document.body.style.overflow
      document.body.style.overflow = SCROLL_LOCKED
    }
    lockCount += 1
    return () => {
      lockCount -= 1
      if (lockCount === 0) {
        document.body.style.overflow = savedOverflow
      }
    }
  }, [enabled])
}
