import type { ComponentPropsWithRef, ReactNode } from 'react'
import { FieldMessages } from '@/components/ui/Field/FieldMessages'
import { fieldDescribedBy, useFieldIds } from '@/components/ui/Field/fieldIds'
import { cn } from '@/lib/cn'

export type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type'> & {
  label: ReactNode
  description?: ReactNode
  error?: string
}

// Native checkbox wrapped by its label, so clicking the text toggles it and
// Space works through the browser. Indeterminate state is not supported.
export function Checkbox({
  label,
  description,
  error,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: CheckboxProps) {
  const ids = useFieldIds(id)

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={ids.inputId}
        className="flex items-start gap-2 text-sm font-medium text-foreground"
      >
        <input
          {...rest}
          id={ids.inputId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={fieldDescribedBy(
            ids,
            { description, error },
            ariaDescribedBy,
          )}
          className={cn(
            'mt-0.5 size-4 shrink-0 accent-primary',
            error && 'outline-2 outline-offset-2 outline-danger',
            className,
          )}
        />
        <span>{label}</span>
      </label>
      <div className="pl-6">
        <FieldMessages
          descriptionId={ids.descriptionId}
          errorId={ids.errorId}
          description={description}
          error={error}
        />
      </div>
    </div>
  )
}
