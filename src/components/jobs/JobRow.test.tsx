import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { pendingFetch, trackedJob } from '@/api/jobs/jobTestApi'
import { withJobsApp } from '@/api/jobs/withJobsApp'
import { formatDateTime } from '@/lib/format'
import type { TrackedJob } from '@/types/jobs'
import { JobsPage } from '@/pages/JobsPage'

const CREATED_AT = '2026-12-11T10:00:00Z'

function renderRow(job: TrackedJob) {
  return render(withJobsApp(<JobsPage />, [job]))
}

function cancelWire(status: string, progress: number) {
  return {
    job_id: 'job_7',
    status,
    progress,
    created_at: CREATED_AT,
    error: null,
  }
}

describe('JobRow', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders job details', () => {
    renderRow(
      trackedJob({
        jobId: 'job_7',
        productId: 'ast_00042',
        productName: 'Oak bench',
        status: 'running',
        progress: 42,
        createdAt: CREATED_AT,
      }),
    )

    expect(screen.getByRole('link', { name: 'Oak bench' })).toHaveAttribute(
      'href',
      '/products/ast_00042',
    )
    expect(screen.getByText('job_7')).toBeInTheDocument()
    expect(screen.getByText(formatDateTime(CREATED_AT))).toBeInTheDocument()
    expect(screen.getByText('In progress')).toBeInTheDocument()
    expect(screen.getByText('42%')).toBeInTheDocument()
  })

  it('falls back to the product id when the name is unknown', () => {
    renderRow(
      trackedJob({ jobId: 'job_7', productId: 'ast_00042', productName: null }),
    )

    expect(
      screen.getByRole('link', { name: 'Product ast_00042' }),
    ).toBeInTheDocument()
  })

  it('cancel sends one request and disables the button while pending', async () => {
    const { fetchMock, respond } = pendingFetch()
    renderRow(trackedJob({ jobId: 'job_7', status: 'queued' }))

    const button = screen.getByRole('button', { name: 'Cancel job job_7' })
    fireEvent.click(button)
    fireEvent.click(button)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('button', { name: 'Cancelling…' })).toBeDisabled()
    respond(
      new Response(JSON.stringify(cancelWire('cancelled', 0)), { status: 200 }),
    )
    const row = screen.getByRole('listitem')
    expect(await within(row).findByRole('status')).toHaveTextContent(
      'Cancel request received',
    )
  })

  it('acknowledges the cancel in the row and shows the returned progress', async () => {
    const { respond } = pendingFetch()
    renderRow(trackedJob({ jobId: 'job_7', status: 'running', progress: 10 }))

    fireEvent.click(screen.getByRole('button', { name: 'Cancel job job_7' }))
    respond(
      new Response(JSON.stringify(cancelWire('cancelled', 19)), {
        status: 200,
      }),
    )

    const row = screen.getByRole('listitem')
    expect(await within(row).findByRole('status')).toHaveTextContent(
      'Cancel request received',
    )
    expect(within(row).getByText('Cancelled')).toBeInTheDocument()
    expect(within(row).getByText('Stopped at 19%')).toBeInTheDocument()
    expect(within(row).queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows an active job the server no longer knows as unknown, not removed', () => {
    renderRow(
      trackedJob({ jobId: 'job_7', status: 'running', serverState: 'gone' }),
    )

    expect(screen.getByText('Status unknown')).toBeInTheDocument()
    expect(
      screen.getByText('No longer tracked by the server'),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Cancel job/ }),
    ).not.toBeInTheDocument()
  })

  it('keeps a finished job visible with no cancel action once the server purges it', () => {
    renderRow(
      trackedJob({
        jobId: 'job_7',
        status: 'done',
        progress: 100,
        serverState: 'gone',
      }),
    )

    expect(screen.getByText('Completed')).toBeInTheDocument()
    expect(
      screen.getByText('No longer tracked by the server'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
