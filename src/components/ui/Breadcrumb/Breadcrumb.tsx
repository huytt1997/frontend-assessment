import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { BreadcrumbItem } from './types'

export type BreadcrumbProps = {
  items: readonly BreadcrumbItem[]
}

const SEPARATOR_ICON_SIZE = 14

// Location trail in a labelled nav and ordered list. Items with `to` are router links.
// The last item is the current page: plain text with aria-current="page", never a link.
export function Breadcrumb({ items }: BreadcrumbProps) {
  if (items.length === 0) return null
  const lastIndex = items.length - 1

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isCurrent = index === lastIndex
          return (
            <li
              key={`${index}-${item.label}`}
              className="flex items-center gap-1"
            >
              {isCurrent ? (
                <span
                  aria-current="page"
                  className="font-medium text-foreground"
                >
                  {item.label}
                </span>
              ) : item.to ? (
                <Link
                  to={item.to}
                  className="hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {item.label}
                </Link>
              ) : (
                <span>{item.label}</span>
              )}
              {isCurrent ? null : (
                <ChevronRight aria-hidden="true" size={SEPARATOR_ICON_SIZE} />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
