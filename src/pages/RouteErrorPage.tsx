import { useEffect } from 'react'
import { Link, useRouteError } from 'react-router'
import { describeError } from '@/components/ErrorBoundary'
import { Container } from '@/components/ui/Container'
import { ErrorState } from '@/components/ui/ErrorState'
import { paths } from '@/routes/paths'

const LOG_MESSAGE = '[RouteErrorPage] route render failed'

// Replaces the route tree when a page throws, so the user sees a message and a way home.
export function RouteErrorPage() {
  const error = useRouteError()

  useEffect(() => {
    console.error(LOG_MESSAGE, describeError(error))
  }, [error])

  return (
    <Container className="flex flex-col gap-4">
      <ErrorState
        title="This page could not be shown"
        message="Something went wrong while loading this page. Go back home and try again."
      />
      <Link to={paths.catalog} className="text-primary underline">
        Back to home
      </Link>
    </Container>
  )
}
