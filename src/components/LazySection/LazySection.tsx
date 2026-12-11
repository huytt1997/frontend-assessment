import { Suspense, useState, type ReactNode } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ErrorState } from '@/components/ui/ErrorState'
import { Spinner } from '@/components/ui/Spinner'
import { createRetryableLazy, type ComponentFactory } from '@/lib/lazyWithRetry'

const LOADING_LABEL = 'Loading…'
const ERROR_MESSAGE = 'This part of the page could not be loaded. Try again.'

export type LazySectionProps = {
  // Called when the section first renders and again on each retry.
  load: ComponentFactory<object>
  fallback?: ReactNode
  errorTitle?: string
}

// Loads one section on demand. A failed load shows ErrorState inside its own boundary, so
// siblings keep rendering. Retry swaps in a fresh lazy wrapper (React.lazy caches rejections).
// Callers that reuse one LazySection for different loaders must pass a distinct `key`.
export function LazySection({ load, fallback, errorTitle }: LazySectionProps) {
  const [retryable, setRetryable] = useState(() => createRetryableLazy(load))
  const { Component } = retryable

  const retry = () => setRetryable((current) => current.retry())

  return (
    <ErrorBoundary
      onReset={retry}
      fallback={({ reset }) => (
        <ErrorState
          title={errorTitle}
          message={ERROR_MESSAGE}
          onRetry={reset}
        />
      )}
    >
      <Suspense
        fallback={
          fallback ?? (
            <div className="flex justify-center p-6">
              <Spinner label={LOADING_LABEL} />
            </div>
          )
        }
      >
        <Component />
      </Suspense>
    </ErrorBoundary>
  )
}
