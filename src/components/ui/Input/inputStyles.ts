import type { Size } from '@/types/ui'

export const inputSizeClasses = {
  sm: 'h-8 px-2.5 text-sm',
  md: 'h-10 px-3 text-base',
  lg: 'h-12 px-4 text-lg',
} as const satisfies Record<Size, string>
