import { z } from 'zod'

// Wire shapes are snake_case, as the backend sends them (data-integrity §1).
// Product is the camelCase shape the UI uses; the mapping lives in src/api/catalog.
export const productStatusSchema = z.enum([
  'draft',
  'review',
  'approved',
  'archived',
])

export type ProductStatus = z.infer<typeof productStatusSchema>

// Relative paths only: an absolute or protocol-relative URL would bypass the API origin.
const relativePathSchema = z
  .string()
  .refine((value) => value.startsWith('/') && !value.startsWith('//'), {
    error: 'must be a path starting with a single /',
  })

export const assetSchema = z.object({
  id: z.string(),
  name: z.string(),
  project: z.string(),
  status: productStatusSchema,
  created_at: z.string(),
  width: z.number(),
  height: z.number(),
  url: relativePathSchema,
})

export const assetPageSchema = z.object({
  items: z.array(assetSchema),
  next_cursor: z.string().nullable(),
  total: z.number().int().nonnegative(),
})

export type AssetPage = z.infer<typeof assetPageSchema>

export type Product = {
  id: string
  name: string
  project: string
  status: ProductStatus
  createdAt: string
  imageUrl: string
}

export type ProductPage = {
  items: Product[]
  nextCursor: string | null
  total: number
}
