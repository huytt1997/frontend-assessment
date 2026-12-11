import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Field } from '@/components/ui/Field/Field'
import { fieldDescribedBy, useFieldIds } from '@/components/ui/Field/fieldIds'
import {
  controlBaseClasses,
  controlInvalidClasses,
  controlValidClasses,
} from '@/components/ui/Field/fieldStyles'
import { cn } from '@/lib/cn'
import type { SelectOption } from './types'

export type SelectProps = Omit<ComponentPropsWithRef<'select'>, 'children'> & {
  label: ReactNode
  options: readonly SelectOption[]
  placeholder?: string
  description?: ReactNode
  error?: string
  hideLabel?: boolean
}

// The placeholder is a disabled option with an empty value. It is selected
// while the value is empty, and it cannot be picked again once a value is set.
export function Select({
  label,
  options,
  placeholder,
  description,
  error,
  hideLabel = false,
  id,
  required,
  value,
  defaultValue,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: SelectProps) {
  const ids = useFieldIds(id)
  // The browser selects the first enabled option when none is selected, which
  // would skip a disabled placeholder. With no value given, start on the placeholder.
  const initialValue =
    value === undefined
      ? (defaultValue ?? (placeholder !== undefined ? '' : undefined))
      : undefined

  return (
    <Field
      id={ids.inputId}
      label={label}
      description={description}
      error={error}
      required={required}
      hideLabel={hideLabel}
    >
      <select
        {...rest}
        id={ids.inputId}
        required={required}
        value={value}
        defaultValue={initialValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={fieldDescribedBy(
          ids,
          { description, error },
          ariaDescribedBy,
        )}
        className={cn(
          controlBaseClasses,
          'h-10 px-3 text-base',
          error ? controlInvalidClasses : controlValidClasses,
          className,
        )}
      >
        {placeholder !== undefined ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  )
}
