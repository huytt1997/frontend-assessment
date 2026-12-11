import { useState } from 'react'
import { assertNever } from '@/lib/assertNever'
import { Card, CardContent, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { Stack } from '@/components/ui/Stack'
import { Button } from '@/components/ui/Button'

type LoadState = 'loading' | 'error' | 'empty' | 'ready'

const STATES: readonly LoadState[] = ['loading', 'error', 'empty', 'ready']

// Showcase only: every async view renders all four states. See docs/components/layout.md.
export default function StatesDemo() {
  const [state, setState] = useState<LoadState>('loading')

  return (
    <Stack gap={4}>
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Demo state"
      >
        {STATES.map((name) => (
          <Button
            key={name}
            size="sm"
            variant={state === name ? 'primary' : 'outline'}
            aria-pressed={state === name}
            onClick={() => setState(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <StateView state={state} onRetry={() => setState('ready')} />
    </Stack>
  )
}

type StateViewProps = {
  state: LoadState
  onRetry: () => void
}

function StateView({ state, onRetry }: StateViewProps) {
  switch (state) {
    case 'loading':
      return (
        <Stack gap={3}>
          <Spinner label="Loading projects" />
          <Skeleton shape="rect" />
        </Stack>
      )
    case 'error':
      return (
        <ErrorState
          message="The projects could not be loaded."
          onRetry={onRetry}
        />
      )
    case 'empty':
      return (
        <EmptyState
          title="No projects yet"
          description="Create a project to see it here."
        />
      )
    case 'ready':
      return (
        <Card>
          <CardTitle>Starter project</CardTitle>
          <CardContent>
            <p className="text-sm">The populated success state.</p>
          </CardContent>
        </Card>
      )
    default:
      return assertNever(state)
  }
}
