import { useId } from 'react'

export type FieldIds = {
  inputId: string
  descriptionId: string
  errorId: string
}

// Derived ids keep the description and error linked to the control that owns
// them. Ids come from useId or an explicit prop, never from `name`, so two
// fields that share a name still get unique ids.
export function deriveFieldIds(inputId: string): FieldIds {
  return {
    inputId,
    descriptionId: `${inputId}-description`,
    errorId: `${inputId}-error`,
  }
}

export function useFieldIds(idProp?: string): FieldIds {
  const generatedId = useId()
  return deriveFieldIds(idProp ?? generatedId)
}

// Builds an aria-describedby value from the messages that are actually
// rendered. An id for an element that is not in the DOM is never listed.
export function describedBy(
  ids: { descriptionId?: string; errorId?: string },
  extra?: string,
): string | undefined {
  const tokens = [ids.descriptionId, ids.errorId, extra].filter(
    (token): token is string => Boolean(token),
  )
  return tokens.length > 0 ? tokens.join(' ') : undefined
}

// Describes a control by the description and error that are actually shown,
// plus any ids the caller already passed in.
export function fieldDescribedBy(
  ids: FieldIds,
  messages: { description?: unknown; error?: unknown },
  extra?: string,
): string | undefined {
  return describedBy(
    {
      descriptionId: messages.description ? ids.descriptionId : undefined,
      errorId: messages.error ? ids.errorId : undefined,
    },
    extra,
  )
}
