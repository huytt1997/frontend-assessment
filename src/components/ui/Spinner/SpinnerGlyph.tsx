import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Size } from '@/types/ui'

const glyphSizeClasses = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
} as const satisfies Record<Size, string>

export type SpinnerGlyphProps = {
  size?: Size
  className?: string
}

// The animated icon only. It is hidden from assistive tech; the text that
// announces loading lives in <Spinner>. Button reuses it so no nested status
// region appears inside the button's accessible name.
export function SpinnerGlyph({ size = 'md', className }: SpinnerGlyphProps) {
  return (
    <LoaderCircle
      aria-hidden="true"
      className={cn(
        'motion-safe:animate-spin',
        glyphSizeClasses[size],
        className,
      )}
    />
  )
}
