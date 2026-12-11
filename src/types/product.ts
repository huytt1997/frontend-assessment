import { z } from 'zod'

// Wire shape of GET /api/products/{id}/frames, snake_case as the backend sends it
// (data-integrity §1). One frame per 360 view: `index` orders them and `angle` is the degree.
// Relative paths only, as in src/types/catalog.ts. That check is repeated here because it is
// not exported from there (see the Task 1 ruling in the SDD ledger).
const relativePathSchema = z
  .string()
  .refine((value) => value.startsWith('/') && !value.startsWith('//'), {
    error: 'must be a path starting with a single /',
  })

const MAX_ANGLE_DEGREES = 359

const frameWireSchema = z.object({
  index: z.number().int().nonnegative(),
  angle: z.number().int().min(0).max(MAX_ANGLE_DEGREES),
  url: relativePathSchema,
})

export const framesResponseSchema = z.object({
  product_id: z.string(),
  frames: z.array(frameWireSchema),
})

// A frame as the UI uses it: `url` is absolute, resolved by src/api/product.
export type ProductFrame = {
  index: number
  angle: number
  url: string
}
