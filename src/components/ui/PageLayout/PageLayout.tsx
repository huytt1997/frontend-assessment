import type { ReactNode } from 'react'
import { Grid } from '@/components/ui/Grid'
import { Stack } from '@/components/ui/Stack'

export type PageLayoutProps = {
  header?: ReactNode
  sidebar?: ReactNode
  sidebarLabel?: string
  children: ReactNode
}

const DEFAULT_SIDEBAR_LABEL = 'Sidebar'

// With a sidebar, the grid is one column on small screens (sidebar above the
// content) and four columns from lg up (sidebar one part, content three).
const sidebarCols = { base: 1, lg: 4 } as const

// Page scaffold. The app shell owns the single <main>, so this renders divs only.
export function PageLayout({
  header,
  sidebar,
  sidebarLabel = DEFAULT_SIDEBAR_LABEL,
  children,
}: PageLayoutProps) {
  const hasSidebar = Boolean(sidebar)

  return (
    <Stack gap={6}>
      {header}
      <Grid cols={hasSidebar ? sidebarCols : 1} gap={6}>
        {hasSidebar ? (
          <aside aria-label={sidebarLabel} className="lg:col-span-1">
            {sidebar}
          </aside>
        ) : null}
        <div className={hasSidebar ? 'min-w-0 lg:col-span-3' : 'min-w-0'}>
          {children}
        </div>
      </Grid>
    </Stack>
  )
}
