import {
  Archive,
  CircleCheck,
  Eye,
  Pencil,
  type LucideIcon,
} from 'lucide-react'
import { assertNever } from '@/lib/assertNever'
import type { Product, ProductStatus } from '@/types/catalog'

export type ProductHeaderProps = {
  productId: string
  // Undefined on a cold deep link: the catalog cache has no metadata for this id (D-08).
  product: Product | undefined
}

// The name is the page's h1 in the display face. The id, project and status are in the sans
// face, and the status is an icon and a word, never colour alone.
export function ProductHeader({ productId, product }: ProductHeaderProps) {
  return (
    <header className="flex flex-col gap-3">
      <h1 className="text-3xl text-foreground">
        {product?.name ?? `Product ${productId}`}
      </h1>
      <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <div className="flex gap-2">
          <dt className="text-muted-foreground">Product ID</dt>
          <dd className="text-foreground">{productId}</dd>
        </div>
        {product ? (
          <>
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Project</dt>
              <dd className="text-foreground">{product.project}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <StatusLabel status={product.status} />
              </dd>
            </div>
          </>
        ) : null}
      </dl>
    </header>
  )
}

type StatusPresentation = { label: string; Icon: LucideIcon; tone: string }

function statusPresentation(status: ProductStatus): StatusPresentation {
  switch (status) {
    case 'draft':
      return { label: 'Draft', Icon: Pencil, tone: 'text-muted-foreground' }
    case 'review':
      return { label: 'In review', Icon: Eye, tone: 'text-info' }
    case 'approved':
      return { label: 'Approved', Icon: CircleCheck, tone: 'text-success' }
    case 'archived':
      return { label: 'Archived', Icon: Archive, tone: 'text-muted-foreground' }
    default:
      return assertNever(status)
  }
}

function StatusLabel({ status }: { status: ProductStatus }) {
  const { label, Icon, tone } = statusPresentation(status)
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${tone}`}>
      <Icon aria-hidden="true" className="size-4" />
      {label}
    </span>
  )
}
