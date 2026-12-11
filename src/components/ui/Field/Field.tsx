import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { FieldMessages } from './FieldMessages'
import { deriveFieldIds } from './fieldIds'

export type FieldProps = {
  id: string
  label: ReactNode
  description?: ReactNode
  error?: string
  required?: boolean
  hideLabel?: boolean
  children: ReactNode
}

// Internal building block: owns the label, description and error markup. The
// child control must use the same `id` and the ids from deriveFieldIds(id).
export function Field({
  id,
  label,
  description,
  error,
  required = false,
  hideLabel = false,
  children,
}: FieldProps) {
  const ids = deriveFieldIds(id)

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={cn(
          'text-sm font-medium text-foreground',
          hideLabel && 'sr-only',
        )}
      >
        {label}
        {required ? (
          <span className="ml-1 font-normal text-muted-foreground">
            (required)
          </span>
        ) : null}
      </label>
      {children}
      <FieldMessages
        descriptionId={ids.descriptionId}
        errorId={ids.errorId}
        description={description}
        error={error}
      />
    </div>
  )
}
