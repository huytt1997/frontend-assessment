import { useState } from 'react'
import { Pagination } from '@/components/ui/Pagination'

// Showcase only: a deletable usage example for Pagination. See docs/components/navigation.md.
const PAGE_COUNT = 12

export default function PaginationDemo() {
  const [page, setPage] = useState(1)

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Page <span className="font-mono">{page}</span> of {PAGE_COUNT}
      </p>
      <Pagination page={page} pageCount={PAGE_COUNT} onPageChange={setPage} />
    </div>
  )
}
