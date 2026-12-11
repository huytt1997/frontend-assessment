import type { ComponentPropsWithRef, ReactNode } from 'react'
import { SpinnerGlyph } from '@/components/ui/Spinner'
import { cn } from '@/lib/cn'
import type { Size } from '@/types/ui'
import {
  buttonBaseClasses,
  buttonSizeClasses,
  buttonVariantClasses,
} from './buttonStyles'
import type { ButtonVariant } from './types'

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: ButtonVariant
  size?: Size
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
}

// Icon-only usage has no text child: pass aria-label, because the icons are
// hidden from assistive tech.
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  type = 'button',
  disabled = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  const isInert = disabled || loading

  return (
    <button
      {...rest}
      type={type}
      disabled={isInert}
      aria-busy={loading ? true : undefined}
      className={cn(
        buttonBaseClasses,
        buttonVariantClasses[variant],
        buttonSizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
    >
      {loading ? (
        <SpinnerGlyph size={size} />
      ) : leftIcon ? (
        <span aria-hidden="true">{leftIcon}</span>
      ) : null}
      {children}
      {!loading && rightIcon ? (
        <span aria-hidden="true">{rightIcon}</span>
      ) : null}
    </button>
  )
}
