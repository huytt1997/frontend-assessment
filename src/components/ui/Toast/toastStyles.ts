import type { Tone } from '@/types/ui'

// Tailwind only sees literal class strings, so every tone is a static entry here.
export const toastPanelClasses =
  'pointer-events-auto flex w-full items-start gap-3 rounded-lg border border-border bg-background p-4 text-foreground shadow-lg'

export const toastIconClasses = {
  neutral: 'text-muted-foreground',
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
} as const satisfies Record<Tone, string>

// Read by screen readers before the title, so the tone is also in the text.
export const toastToneLabels = {
  neutral: 'Notice',
  primary: 'Notice',
  success: 'Success',
  warning: 'Warning',
  danger: 'Error',
  info: 'Info',
} as const satisfies Record<Tone, string>
