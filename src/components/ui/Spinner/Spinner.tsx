import { cn } from '@/lib/cn'
import type { Size } from '@/types/ui'
import { SpinnerGlyph } from './SpinnerGlyph'

const DEFAULT_LABEL = 'Loading'

export type SpinnerProps = {
  size?: Size
  label?: string
  className?: string
}

export function Spinner({
  size = 'md',
  label = DEFAULT_LABEL,
  className,
}: SpinnerProps) {
  return (
    <span
      role="status"
      className={cn('inline-flex items-center text-primary', className)}
    >
      <SpinnerGlyph size={size} />
      <span className="sr-only">{label}</span>
    </span>
  )
}
