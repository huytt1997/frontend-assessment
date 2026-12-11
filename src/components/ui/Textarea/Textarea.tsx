import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Field } from '@/components/ui/Field/Field'
import { fieldDescribedBy, useFieldIds } from '@/components/ui/Field/fieldIds'
import {
  controlBaseClasses,
  controlInvalidClasses,
  controlValidClasses,
} from '@/components/ui/Field/fieldStyles'
import { cn } from '@/lib/cn'

export const DEFAULT_TEXTAREA_ROWS = 4

export type TextareaProps = ComponentPropsWithRef<'textarea'> & {
  label: ReactNode
  description?: ReactNode
  error?: string
  hideLabel?: boolean
}

// Same label, description and error contract as Input.
export function Textarea({
  label,
  description,
  error,
  hideLabel = false,
  id,
  required,
  rows = DEFAULT_TEXTAREA_ROWS,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: TextareaProps) {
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
      <textarea
        {...rest}
        id={ids.inputId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescribedBy(
          ids,
          { description, error },
          ariaDescribedBy,
        )}
        className={cn(
          controlBaseClasses,
          'px-3 py-2 text-base',
          error ? controlInvalidClasses : controlValidClasses,
          className,
        )}
      />
    </Field>
  )
}
