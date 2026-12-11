import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { JobSyncNotice } from './JobSyncNotice'

describe('JobSyncNotice', () => {
  it('shows nothing while live updates are fine', () => {
    const { container } = render(<JobSyncNotice issue={null} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('says when polling is paused and when it resumes', () => {
    render(
      <JobSyncNotice
        issue={{ kind: 'rate-limited', retryAt: Date.now() + 7000 }}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Live updates paused, retrying in 7 seconds',
    )
  })

  it('says when live updates cannot reach the server', () => {
    render(<JobSyncNotice issue={{ kind: 'unreachable' }} />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Live updates unavailable, retrying',
    )
  })
})
