import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'

export type FieldMessagesProps = {
  descriptionId: string
  errorId: string
  description?: ReactNode
  error?: string
}

// Renders only the messages that are present, so every id listed in
// aria-describedby points at a rendered element.
export function FieldMessages({
  descriptionId,
  errorId,
  description,
  error,
}: FieldMessagesProps) {
  return (
    <>
      {description ? (
        <p id={descriptionId} className="text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          className="flex items-center gap-1.5 text-sm font-medium text-danger"
        >
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </>
  )
}
