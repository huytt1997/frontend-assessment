import type { ReactNode } from 'react'
import { FieldMessages } from '@/components/ui/Field/FieldMessages'
import { fieldDescribedBy, useFieldIds } from '@/components/ui/Field/fieldIds'
import { cn } from '@/lib/cn'
import type { RadioOption, RadioOrientation } from './types'

export type RadioGroupProps = {
  name: string
  legend: ReactNode
  options: readonly RadioOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  description?: ReactNode
  error?: string
  required?: boolean
  disabled?: boolean
  orientation?: RadioOrientation
}

// A fieldset with a legend. Controlled when `value` is set, otherwise the
// browser keeps the state from `defaultValue`. Arrow keys come from native radios.
// The error is linked to the group through aria-describedby: aria-invalid is not
// supported on radio inputs, so it is not set there.
export function RadioGroup({
  name,
  legend,
  options,
  value,
  defaultValue,
  onValueChange,
  description,
  error,
  required = false,
  disabled = false,
  orientation = 'vertical',
}: RadioGroupProps) {
  const ids = useFieldIds()
  const isControlled = value !== undefined

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={fieldDescribedBy(ids, { description, error })}
      className="flex min-w-0 flex-col gap-2"
    >
      <legend className="text-sm font-medium text-foreground">
        {legend}
        {required ? (
          <span className="ml-1 font-normal text-muted-foreground">
            (required)
          </span>
        ) : null}
      </legend>
      <div
        className={cn(
          'flex gap-3',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
        )}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="flex items-start gap-2 text-sm text-foreground"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              disabled={option.disabled}
              required={required}
              checked={isControlled ? value === option.value : undefined}
              defaultChecked={
                isControlled ? undefined : defaultValue === option.value
              }
              onChange={() => onValueChange?.(option.value)}
              className="mt-0.5 size-4 shrink-0 accent-primary"
            />
            <span className="flex flex-col">
              <span className="font-medium">{option.label}</span>
              {option.description ? (
                <span className="text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
      <FieldMessages
        descriptionId={ids.descriptionId}
        errorId={ids.errorId}
        description={description}
        error={error}
      />
    </fieldset>
  )
}
