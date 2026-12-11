import type { Tone } from '@/types/ui'

// Static maps: Tailwind only sees literal class strings. Each tone pairs a
// subtle background with a text color; the label text itself carries meaning.
export const badgeToneClasses = {
  neutral: 'border-border bg-muted text-muted-foreground',
  primary: 'border-primary bg-primary text-primary-foreground',
  success: 'border-success bg-success-subtle text-success',
  warning: 'border-warning bg-warning-subtle text-warning',
  danger: 'border-danger bg-danger-subtle text-danger',
  info: 'border-info bg-info-subtle text-info',
} as const satisfies Record<Tone, string>

export const badgeSizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
} as const satisfies Record<'sm' | 'md', string>
