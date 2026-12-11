import {
  useForm,
  type FieldValues,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'

// Errors appear after a field is blurred, then update on every change. Callers can override it.
export const DEFAULT_FORM_MODE = 'onTouched' as const

// react-hook-form with a Zod schema as the only validator. The schema is the single source of
// truth: handleSubmit receives the parsed output (trimmed, typed), never the raw input.
export function useZodForm<TSchema extends z.ZodType<FieldValues, FieldValues>>(
  schema: TSchema,
  options: Omit<
    UseFormProps<z.input<TSchema>, unknown, z.output<TSchema>>,
    'resolver'
  > = {},
): UseFormReturn<z.input<TSchema>, unknown, z.output<TSchema>> {
  return useForm<z.input<TSchema>, unknown, z.output<TSchema>>({
    mode: DEFAULT_FORM_MODE,
    ...options,
    resolver: zodResolver(schema),
  })
}
