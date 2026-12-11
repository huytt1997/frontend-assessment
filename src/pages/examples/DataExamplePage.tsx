import type { UseQueryResult } from '@tanstack/react-query'
import type { ApiError } from '@/api/errors'
import { useDemoUsers, type DemoUser } from '@/api/demo'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Grid, type ResponsiveCols } from '@/components/ui/Grid'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { assertNever } from '@/lib/assertNever'
import { DemoUserCard } from './DemoUserCard'

type UsersQuery = UseQueryResult<DemoUser[], ApiError>

export type UsersView =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'empty' }
  | { kind: 'success'; users: readonly DemoUser[] }

const SKELETON_COUNT = 3
const USER_GRID_COLS: ResponsiveCols = { base: 1, md: 2, lg: 3 }

// Maps query state to exactly one view. Cached users win over a later error, so a failed
// refetch keeps the last good list on screen instead of hiding it.
function toUsersView(query: UsersQuery): UsersView {
  if (query.data) {
    return query.data.length === 0
      ? { kind: 'empty' }
      : { kind: 'success', users: query.data }
  }
  if (query.isError) return { kind: 'error' }
  return { kind: 'loading' }
}

// Demo content: shows one request through the API client, with every state rendered explicitly.
export function DataExamplePage() {
  const query = useDemoUsers()
  return (
    <Container className="flex flex-col gap-6">
      <PageHeader
        title="Data example"
        description="Users load from a static JSON fixture through the API client and are validated at the boundary."
      />
      <UsersContent
        view={toUsersView(query)}
        onRetry={() => void query.refetch()}
      />
    </Container>
  )
}

export type UsersContentProps = { view: UsersView; onRetry: () => void }

function UsersContent({ view, onRetry }: UsersContentProps) {
  switch (view.kind) {
    case 'loading':
      return (
        <>
          <p className="sr-only">Loading users</p>
          <Grid as="ul" cols={USER_GRID_COLS} gap={4} aria-busy="true">
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <li key={index}>
                <Skeleton />
              </li>
            ))}
          </Grid>
        </>
      )
    case 'error':
      return (
        <ErrorState
          title="Users could not be loaded"
          message="Check your connection, then try again."
          onRetry={onRetry}
        />
      )
    case 'empty':
      return (
        <EmptyState
          title="No users yet"
          description="The demo fixture has no users to show."
        />
      )
    case 'success':
      return (
        <Grid as="ul" cols={USER_GRID_COLS} gap={4}>
          {view.users.map((user) => (
            <li key={user.id}>
              <DemoUserCard user={user} />
            </li>
          ))}
        </Grid>
      )
    default:
      return assertNever(view)
  }
}
