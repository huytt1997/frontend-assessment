import type { ReactNode } from 'react'
import { Stack } from '@/components/ui/Stack'

export type PageHeaderProps = {
  title: string
  description?: ReactNode
  actions?: ReactNode
  breadcrumb?: ReactNode
}

// One PageHeader per page: its title is the page's only h1. The wrapper is a
// div, not header, so the page does not gain an extra banner landmark.
export function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
}: PageHeaderProps) {
  return (
    <Stack gap={3}>
      {breadcrumb}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
          {description ? (
            <div className="text-sm text-muted-foreground">{description}</div>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </Stack>
  )
}
