import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ErrorState } from './ErrorState'

describe('ErrorState', () => {
  it('announces error and retries', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<ErrorState message="Could not load invoices." onRetry={onRetry} />)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Something went wrong')
    expect(alert).toHaveTextContent('Could not load invoices.')

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('hides retry without handler', () => {
    render(<ErrorState message="Offline." />)

    expect(screen.getByRole('alert')).toHaveTextContent('Offline.')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('accepts a custom title and retry label', () => {
    render(
      <ErrorState
        title="Upload failed"
        retryLabel="Retry upload"
        onRetry={() => {}}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Upload failed' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Retry upload' }),
    ).toBeInTheDocument()
  })
})
