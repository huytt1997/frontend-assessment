import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

describe('ErrorBoundary', () => {
  it('renders fallback and resets', async () => {
    const user = userEvent.setup()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onReset = vi.fn()
    let shouldThrow = true

    function Section() {
      if (shouldThrow) throw new Error('section broke')
      return <p>Section content</p>
    }

    render(
      <ErrorBoundary
        onReset={onReset}
        fallback={({ reset }) => (
          <div>
            <p>Section failed</p>
            <button type="button" onClick={reset}>
              Retry section
            </button>
          </div>
        )}
      >
        <Section />
      </ErrorBoundary>,
    )

    expect(screen.getByText('Section failed')).toBeInTheDocument()
    // Only the name and message are logged, never the error object itself.
    expect(errorSpy).toHaveBeenCalledWith(
      '[ErrorBoundary] section render failed',
      { name: 'Error', message: 'section broke' },
    )

    shouldThrow = false
    await user.click(screen.getByRole('button', { name: 'Retry section' }))

    expect(onReset).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Section content')).toBeInTheDocument()
  })

  it('treats a non-Error throw as a failure with a placeholder message', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    function Thrower(): never {
      throw 'plain string'
    }

    render(
      <ErrorBoundary fallback={() => <p>Section failed</p>}>
        <Thrower />
      </ErrorBoundary>,
    )

    expect(screen.getByText('Section failed')).toBeInTheDocument()
    expect(errorSpy).toHaveBeenCalledWith(
      '[ErrorBoundary] section render failed',
      { name: 'UnknownError', message: 'Non-Error value thrown' },
    )
  })
})
