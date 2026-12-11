import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { clampPage, getPaginationRange } from './getPaginationRange'

export type PaginationProps = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  siblingCount?: number
  label?: string
}

const DEFAULT_LABEL = 'Pagination'
const ICON_SIZE = 16

// Numbered pagination inside a labelled nav. The current page carries
// aria-current="page". Previous and Next are disabled at the ends. An ellipsis is
// plain text, not a control. Renders nothing when there is at most one page.
export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblingCount = 1,
  label = DEFAULT_LABEL,
}: PaginationProps) {
  if (pageCount <= 1) return null

  const current = clampPage(page, pageCount)
  const range = getPaginationRange(current, pageCount, siblingCount)

  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ChevronLeft size={ICON_SIZE} />}
            disabled={current <= 1}
            onClick={() => onPageChange(current - 1)}
          >
            Previous
          </Button>
        </li>
        {range.map((item, index) =>
          item === 'ellipsis' ? (
            <li
              key={`ellipsis-${index}`}
              className="px-2 text-muted-foreground"
            >
              <span aria-hidden="true">…</span>
              <span className="sr-only">More pages</span>
            </li>
          ) : (
            <li key={item}>
              <Button
                variant={item === current ? 'primary' : 'ghost'}
                size="sm"
                aria-label={`Page ${item}`}
                aria-current={item === current ? 'page' : undefined}
                onClick={() => {
                  if (item !== current) onPageChange(item)
                }}
              >
                {item}
              </Button>
            </li>
          ),
        )}
        <li>
          <Button
            variant="outline"
            size="sm"
            rightIcon={<ChevronRight size={ICON_SIZE} />}
            disabled={current >= pageCount}
            onClick={() => onPageChange(current + 1)}
          >
            Next
          </Button>
        </li>
      </ul>
    </nav>
  )
}
