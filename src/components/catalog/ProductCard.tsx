import { Link } from 'react-router'
import { Image } from '@/components/ui/Image'
import { productPath } from '@/routes/paths'
import type { Product } from '@/types/catalog'

export type ProductCardProps = {
  product: Product
  // 1-based position in the whole list, for assistive technology.
  position: number
  setSize: number
}

// A swatch-binder tile: the photo sits on the canvas with no card chrome, then a two-line
// caption (name, then id) over a hairline rule. The photo's radius is set with rounded-sm!,
// because the Image frame's own rounded-md would otherwise win (cn does not merge classes).
export function ProductCard({ product, position, setSize }: ProductCardProps) {
  return (
    <li aria-posinset={position} aria-setsize={setSize}>
      <Link to={productPath(product.id)} className="block">
        <Image
          src={product.imageUrl}
          alt=""
          aspectRatio="square"
          className="rounded-sm!"
        />
        <span className="block border-b border-border py-2">
          <span className="block truncate font-medium text-foreground">
            {product.name}
          </span>
          <span className="block truncate text-sm text-muted-foreground">
            {product.id}
          </span>
          <span className="sr-only">Project: {product.project}</span>
        </span>
      </Link>
    </li>
  )
}
