import { z } from 'zod'

export const MAX_PRODUCT_ID_LENGTH = 64

// The route param is untrusted input (data-integrity §1). An id never contains a slash, so
// it always stays one path segment.
const productIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(MAX_PRODUCT_ID_LENGTH)
  .refine((value) => !value.includes('/'), {
    error: 'must not contain a slash',
  })

// Returns the trimmed id, or null when the param is missing or invalid.
export function parseProductId(raw: string | undefined): string | null {
  const result = productIdSchema.safeParse(raw ?? '')
  return result.success ? result.data : null
}
