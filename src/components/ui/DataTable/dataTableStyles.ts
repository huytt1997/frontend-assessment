import type { DataTableAlign } from './types'

// Static lookup keyed by alignment (never interpolated), so Tailwind sees each class.
export const alignClasses = {
  start: 'text-left',
  end: 'text-right',
} as const satisfies Record<DataTableAlign, string>

export const cellClasses = 'px-3 py-2 align-middle text-foreground'
