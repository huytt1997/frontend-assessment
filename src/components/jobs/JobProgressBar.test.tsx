import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { JobProgressBar } from './JobProgressBar'

describe('JobProgressBar', () => {
  it('shows a progress bar with a visible percentage', () => {
    render(<JobProgressBar status="running" progress={42} />)

    const bar = screen.getByRole('progressbar', { name: 'Job progress' })
    expect(bar).toHaveAttribute('aria-valuenow', '42')
    expect(screen.getByText('42%')).toBeInTheDocument()
  })

  it('says it is waiting to start when queued', () => {
    render(<JobProgressBar status="queued" progress={0} />)

    expect(screen.getByText('Waiting to start')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '0',
    )
  })

  it('shows 100% when completed', () => {
    render(<JobProgressBar status="done" progress={100} />)

    expect(screen.getByText('100%')).toBeInTheDocument()
  })

  it('says where a cancelled job stopped', () => {
    render(<JobProgressBar status="cancelled" progress={19} />)

    expect(screen.getByText('Stopped at 19%')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '19',
    )
  })

  it('keeps the last known progress for a job of unknown status', () => {
    render(<JobProgressBar status="unknown" progress={42} />)

    expect(screen.getByText('Last known 42%')).toBeInTheDocument()
  })
})
