import type { Size } from '@/types/ui'

// Tailwind only sees literal class strings, so every size is a static entry here.
export const modalBackdropClasses = 'absolute inset-0 bg-overlay'

export const modalPanelClasses =
  'relative w-full rounded-lg bg-background p-6 text-foreground shadow-xl focus:outline-none'

export const modalSizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
} as const satisfies Record<Size, string>
