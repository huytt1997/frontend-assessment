import type { Gap } from './types'

// Static map: every gap step is a literal utility, so Tailwind emits it.
export const gapClasses = {
  0: 'gap-0',
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  6: 'gap-6',
  8: 'gap-8',
  10: 'gap-10',
  12: 'gap-12',
} as const satisfies Record<Gap, string>
