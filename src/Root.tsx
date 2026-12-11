import { useState } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ErrorState } from '@/components/ui/ErrorState'
import { EnvConfigError, getEnv, type AppEnv } from '@/config/env'
import { ConfigErrorPage } from '@/pages/ConfigErrorPage'
import { App } from './App'

export type RootProps = { loadEnv?: () => AppEnv }

type EnvCheck = { ok: true } | { ok: false; issues: readonly string[] }

// Only EnvConfigError is an expected failure. Anything else is a bug and is rethrown.
function checkEnv(loadEnv: () => AppEnv): EnvCheck {
  try {
    loadEnv()
    return { ok: true }
  } catch (error) {
    if (error instanceof EnvConfigError)
      return { ok: false, issues: error.issues }
    throw error
  }
}

// The env check runs once per mount. The app is wrapped in a boundary so a crash
// shows a retryable message instead of a blank page.
export function Root({ loadEnv = getEnv }: RootProps) {
  const [check] = useState(() => checkEnv(loadEnv))
  if (!check.ok) return <ConfigErrorPage issues={check.issues} />
  return (
    <ErrorBoundary
      fallback={({ reset }) => (
        <ErrorState
          title="The app stopped unexpectedly"
          message="Try again. If the problem continues, reload the page."
          onRetry={reset}
        />
      )}
    >
      <App />
    </ErrorBoundary>
  )
}
