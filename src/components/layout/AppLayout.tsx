import { Outlet, ScrollRestoration } from 'react-router'
import { getEnv } from '@/config/env'
import { Container } from '@/components/ui/Container'
import { MainNav } from './MainNav'
import { MobileNav } from './MobileNav'
import { RouteFocusManager } from './RouteFocusManager'
import { SkipLink } from './SkipLink'
import { MAIN_CONTENT_ID } from './layoutIds'

// Shared shell for every route: skip link, header with the nav, the page in <main>, and a footer.
export function AppLayout() {
  const { appName } = getEnv()
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="border-b border-border">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-4">
          <p className="font-display text-xl font-semibold text-foreground">
            {appName}
          </p>
          <MainNav />
          <MobileNav />
        </Container>
      </header>
      <RouteFocusManager />
      <Container
        as="main"
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="flex-1 py-8 focus:outline-none"
      >
        <Outlet />
      </Container>
      <ScrollRestoration />
      <footer className="border-t border-border">
        <Container className="py-4 text-sm text-muted-foreground">
          © {appName}
        </Container>
      </footer>
    </div>
  )
}
