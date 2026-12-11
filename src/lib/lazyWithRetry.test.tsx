import { Suspense, type ComponentType } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { createRetryableLazy } from './lazyWithRetry'

const CONTENT = 'Loaded content'
const FAILURE = 'Failed to show'

function Loaded() {
  return <p>{CONTENT}</p>
}

// Mirrors how a section renders a lazy component: a boundary for the failure, Suspense for the load.
function renderLazy(Component: ComponentType) {
  return render(
    <ErrorBoundary fallback={() => <p>{FAILURE}</p>}>
      <Suspense fallback={<p>Loading</p>}>
        <Component />
      </Suspense>
    </ErrorBoundary>,
  )
}

describe('createRetryableLazy', () => {
  it('renders the component once the factory resolves', async () => {
    const factory = vi.fn().mockResolvedValue({ default: Loaded })

    renderLazy(createRetryableLazy(factory).Component)

    expect(await screen.findByText(CONTENT)).toBeInTheDocument()
    expect(factory).toHaveBeenCalledTimes(1)
  })

  it('retry re-invokes the factory after a failure', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const factory = vi
      .fn()
      .mockRejectedValueOnce(new Error('chunk request failed'))
      .mockResolvedValueOnce({ default: Loaded })
    const first = createRetryableLazy(factory)

    const failed = renderLazy(first.Component)
    expect(await screen.findByText(FAILURE)).toBeInTheDocument()
    failed.unmount()

    // React.lazy caches the rejection, so the failed wrapper never calls the factory again.
    const stillFailed = renderLazy(first.Component)
    expect(await screen.findByText(FAILURE)).toBeInTheDocument()
    expect(factory).toHaveBeenCalledTimes(1)
    stillFailed.unmount()

    // retry() wraps the factory in a fresh lazy component, so the import runs again and succeeds.
    renderLazy(first.retry().Component)
    expect(await screen.findByText(CONTENT)).toBeInTheDocument()
    expect(factory).toHaveBeenCalledTimes(2)
  })
})
