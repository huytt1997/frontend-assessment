import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Field } from '@/components/ui/Field/Field'
import { fieldDescribedBy, useFieldIds } from '@/components/ui/Field/fieldIds'
import {
  controlBaseClasses,
  controlInvalidClasses,
  controlValidClasses,
} from '@/components/ui/Field/fieldStyles'
import { cn } from '@/lib/cn'
import type { Size } from '@/types/ui'
import { inputSizeClasses } from './inputStyles'

export type InputProps = Omit<ComponentPropsWithRef<'input'>, 'size'> & {
  label: ReactNode
  description?: ReactNode
  error?: string
  hideLabel?: boolean
  size?: Size
}

// A native input underneath, so react-hook-form's register() can attach its
// ref, name, onChange and onBlur through the spread props.
export function Input({
  label,
  description,
  error,
  hideLabel = false,
  size = 'md',
  type = 'text',
  id,
  required,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: InputProps) {
  const ids = useFieldIds(id)

  return (
    <Field
      id={ids.inputId}
      label={label}
      description={description}
      error={error}
      required={required}
      hideLabel={hideLabel}
    >
      <input
        {...rest}
        type={type}
        id={ids.inputId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescribedBy(
          ids,
          { description, error },
          ariaDescribedBy,
        )}
        className={cn(
          controlBaseClasses,
          inputSizeClasses[size],
          error ? controlInvalidClasses : controlValidClasses,
          className,
        )}
      />
    </Field>
  )
}
