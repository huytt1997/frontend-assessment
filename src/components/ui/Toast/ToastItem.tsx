import { useEffect } from 'react'
import {
  X,
  type LucideIcon,
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { Tone } from '@/types/ui'
import {
  toastIconClasses,
  toastPanelClasses,
  toastToneLabels,
} from './toastStyles'
import type { ToastRecord } from './types'

const ICON_SIZE = 20
const DISMISS_ICON_SIZE = 16

const toneIcons: Record<Tone, LucideIcon> = {
  neutral: Info,
  primary: Info,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
}

export type ToastItemProps = {
  toast: ToastRecord
  onDismiss: (id: string) => void
}

// Danger toasts are assertive (role="alert"); the rest are polite status messages.
// The timer is cleared on manual dismiss and on unmount.
export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const { id, durationMs, tone, title, description } = toast

  useEffect(() => {
    if (!Number.isFinite(durationMs)) return
    const timer = setTimeout(() => {
      onDismiss(id)
    }, durationMs)
    return () => {
      clearTimeout(timer)
    }
  }, [id, durationMs, onDismiss])

  const Icon = toneIcons[tone]

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(toastPanelClasses)}
    >
      <Icon
        aria-hidden="true"
        size={ICON_SIZE}
        className={cn('mt-0.5 shrink-0', toastIconClasses[tone])}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-medium">
          <span className="sr-only">{toastToneLabels[tone]}: </span>
          {title}
        </p>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <Button
        variant="ghost"
        size="sm"
        aria-label="Dismiss notification"
        onClick={() => {
          onDismiss(id)
        }}
      >
        <X aria-hidden="true" size={DISMISS_ICON_SIZE} />
      </Button>
    </div>
  )
}
