import type { ReactNode } from 'react'
import { Stack } from '@/components/ui/Stack'

export type EmptyStateProps = {
  title: string
  description?: ReactNode
  icon?: ReactNode
  action?: ReactNode
}

// Shown when a list or result has no items. The icon is decorative, so it is
// hidden from assistive tech; the title carries the meaning.
export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  return (
    <Stack
      align="center"
      gap={3}
      className="rounded-lg border border-dashed border-border bg-surface p-8 text-center"
    >
      {icon ? (
        <span aria-hidden="true" className="text-muted-foreground">
          {icon}
        </span>
      ) : null}
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {description ? (
        <div className="text-sm text-muted-foreground">{description}</div>
      ) : null}
      {action ? <div>{action}</div> : null}
    </Stack>
  )
}
