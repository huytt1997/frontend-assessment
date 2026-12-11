import { Link, useParams } from 'react-router'
import { isApiError } from '@/api/errors'
import { useCachedProduct } from '@/api/product/useCachedProduct'
import { useProductFrames } from '@/api/product/useProductFrames'
import { CreateJobPanel } from '@/components/product/CreateJobPanel'
import { ProductHeader } from '@/components/product/ProductHeader'
import { ProductViewerSection } from '@/components/product/ProductViewerSection'
import { parseProductId } from '@/lib/parseProductId'
import { paths } from '@/routes/paths'

const NOT_FOUND_STATUS = 404

// /products/:productId. The header comes from the catalog cache (D-08); the viewer loads its
// own frames. The right-hand aside holds the job panel (plan 05).
export function ProductDetailPage() {
  const { productId } = useParams()
  const id = parseProductId(productId)
  if (id === null) return <ProductNotFound />
  return <ProductDetail productId={id} />
}

function ProductDetail({ productId }: { productId: string }) {
  const frames = useProductFrames(productId)
  const product = useCachedProduct(productId)
  const isUnknown =
    isApiError(frames.error) && frames.error.status === NOT_FOUND_STATUS
  if (frames.isError && isUnknown) return <ProductNotFound />

  return (
    <div className="flex flex-col gap-6">
      <Link to={paths.catalog} className="w-fit text-sm text-primary underline">
        Back to catalog
      </Link>
      <ProductHeader productId={productId} product={product} />
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ProductViewerSection
            productName={product?.name ?? `Product ${productId}`}
            status={frames.status}
            frames={frames.data}
            error={frames.error}
            onRetry={() => {
              void frames.refetch()
            }}
          />
        </div>
        <aside aria-label="Product actions" className="lg:col-span-2">
          <CreateJobPanel
            productId={productId}
            productName={product?.name ?? null}
          />
        </aside>
      </div>
    </div>
  )
}

function ProductNotFound() {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-3xl text-foreground">Product not found</h1>
      <p className="text-sm text-muted-foreground">
        This product may have been removed, or the link is wrong.
      </p>
      <Link to={paths.catalog} className="text-sm text-primary underline">
        Browse the catalog
      </Link>
    </div>
  )
}
