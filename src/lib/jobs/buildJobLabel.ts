import { MAX_JOB_LABEL_LENGTH } from '@/types/jobs'

const ELLIPSIS = '…'

// "<name> (<id>)". A long name is cut and marked with an ellipsis so the id always stays
// whole. With no usable name (a cold deep link) the label is the id alone (D-04).
export function buildJobLabel(product: {
  id: string
  name: string | null
}): string {
  const name = product.name?.trim() ?? ''
  if (name === '') return product.id
  const suffix = ` (${product.id})`
  const full = `${name}${suffix}`
  if (codePointLength(full) <= MAX_JOB_LABEL_LENGTH) return full
  const roomForName =
    MAX_JOB_LABEL_LENGTH - codePointLength(suffix) - codePointLength(ELLIPSIS)
  const shortened = Array.from(name).slice(0, roomForName).join('')
  return `${shortened}${ELLIPSIS}${suffix}`
}

function codePointLength(value: string): number {
  return Array.from(value).length
}
