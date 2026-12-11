import { cn } from '@/lib/cn'
import { ToastItem } from './ToastItem'
import type { ToastRecord } from './types'

export type ToastViewportProps = {
  toasts: readonly ToastRecord[]
  onDismiss: (id: string) => void
}

// The fixed notification region. The list is an aria-live="polite" region so
// screen readers announce toasts as they arrive.
export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  return (
    <section
      aria-label="Notifications"
      className={cn(
        'pointer-events-none fixed right-4 bottom-4 z-50 w-full max-w-sm',
      )}
    >
      <ol aria-live="polite" className="flex flex-col gap-2">
        {toasts.map((toast) => (
          <li key={toast.id}>
            <ToastItem toast={toast} onDismiss={onDismiss} />
          </li>
        ))}
      </ol>
    </section>
  )
}
