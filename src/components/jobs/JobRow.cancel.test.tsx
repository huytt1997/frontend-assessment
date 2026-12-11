import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, trackedJob, wireJob } from '@/api/jobs/jobTestApi'
import { withJobsApp } from '@/api/jobs/withJobsApp'
import type { TrackedJob } from '@/types/jobs'
import { JobsPage } from '@/pages/JobsPage'

// Answers POST (the cancel) and GET (the refresh) separately, as the server would.
function stubCancelAndRefresh(post: Response, get?: Response) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'POST') return post
      return get ?? jsonResponse(wireJob('job_7'))
    }),
  )
}

function renderRow(job: TrackedJob) {
  return render(withJobsApp(<JobsPage />, [job]))
}

function clickCancel() {
  fireEvent.click(screen.getByRole('button', { name: 'Cancel job job_7' }))
}

describe('JobRow cancel failures', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('handles 409 by refreshing the job and saying it already finished', async () => {
    stubCancelAndRefresh(
      jsonResponse({ error: { code: 'conflict', message: 'done' } }, 409),
      jsonResponse(wireJob('job_7', 'done', 100)),
    )
    renderRow(trackedJob({ jobId: 'job_7', status: 'running', progress: 60 }))

    clickCancel()

    expect(
      await screen.findByText('This job has already finished'),
    ).toBeInTheDocument()
    expect(await screen.findByText('Completed')).toBeInTheDocument()
  })

  it('handles 404 by marking the job gone and keeping its last status', async () => {
    stubCancelAndRefresh(
      jsonResponse({ error: { code: 'not_found', message: 'gone' } }, 404),
    )
    renderRow(trackedJob({ jobId: 'job_7', status: 'queued' }))

    clickCancel()

    expect(
      await screen.findByText('No longer tracked by the server'),
    ).toBeInTheDocument()
    expect(screen.getByText('Status unknown')).toBeInTheDocument()
  })

  it('shows a failure in the row and leaves the job unchanged on other errors', async () => {
    stubCancelAndRefresh(
      jsonResponse({ error: { code: 'internal', message: 'x' } }, 500),
    )
    renderRow(trackedJob({ jobId: 'job_7', status: 'queued' }))

    clickCancel()

    const row = screen.getByRole('listitem')
    expect(await within(row).findByRole('alert')).toHaveTextContent(
      'Could not cancel the job',
    )
    expect(within(row).getByText('Queued')).toBeInTheDocument()
  })
})
