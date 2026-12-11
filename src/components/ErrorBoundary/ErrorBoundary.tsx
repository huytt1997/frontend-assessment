import { Component, type ReactNode } from 'react'
import { describeError, toError } from './describeError'

const LOG_MESSAGE = '[ErrorBoundary] section render failed'

export type ErrorBoundaryFallbackProps = { error: Error; reset: () => void }

export type ErrorBoundaryProps = {
  fallback: (props: ErrorBoundaryFallbackProps) => ReactNode
  onReset?: () => void
  children: ReactNode
}

type ErrorBoundaryState = { error: Error | null }

// Isolates one section: a render error inside `children` shows `fallback` and leaves
// the rest of the page mounted. `reset` clears the error so children render again.
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: toError(error) }
  }

  componentDidCatch(error: unknown): void {
    console.error(LOG_MESSAGE, describeError(error))
  }

  reset = (): void => {
    this.props.onReset?.()
    this.setState({ error: null })
  }

  render(): ReactNode {
    const { error } = this.state
    if (error) return this.props.fallback({ error, reset: this.reset })
    return this.props.children
  }
}
