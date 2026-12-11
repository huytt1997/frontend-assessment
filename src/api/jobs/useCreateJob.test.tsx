import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent } from '@testing-library/react'
import {
  errorResponse,
  jsonResponse,
} from '@/components/catalog/catalogTestApi'
import { useTrackedJobs } from '@/providers/useTrackedJobs'
import { renderWithProviders, screen, waitFor, within } from '@/test/render'
import { pendingFetch, storedJobs } from './jobTestApi'
import { useCreateJob } from './useCreateJob'

const PRODUCT = { id: 'ast_00001', name: 'Oak chair' }
const ACCEPTED_AT = new Date('2026-12-11T10:00:00Z')
const fixedNow = () => ACCEPTED_AT

// Starts the job for PRODUCT when its button is pressed.
function CreateProbe() {
  const { create } = useCreateJob(PRODUCT, fixedNow)
  return (
    <button type="button" onClick={create}>
      Create
    </button>
  )
}

// Lists the tracked jobs from the registry, outside the component that creates them.
function JobList() {
  const { jobs } = useTrackedJobs()
  return (
    <ul aria-label="Tracked jobs">
      {jobs.map((job) => (
        <li key={job.jobId}>{job.jobId}</li>
      ))}
    </ul>
  )
}

// The probe can be unmounted while its request is still in flight.
function LeavablePage() {
  const [mounted, setMounted] = useState(true)
  return (
    <>
      <button type="button" onClick={() => setMounted(false)}>
        Leave
      </button>
      {mounted ? <CreateProbe /> : null}
      <JobList />
    </>
  )
}

describe('useCreateJob', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('tracks the job even when the component unmounts before the answer', async () => {
    const { fetchMock, respond } = pendingFetch()
    renderWithProviders(<LeavablePage />)

    fireEvent.click(screen.getByRole('button', { name: 'Create' }))
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }))
    expect(screen.queryByRole('button', { name: 'Create' })).toBeNull()
    respond(jsonResponse({ job_id: 'job_abc' }, 202))

    await waitFor(() =>
      expect(
        within(screen.getByRole('list', { name: 'Tracked jobs' })).getByText(
          'job_abc',
        ),
      ).toBeInTheDocument(),
    )
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('tracks the accepted job as queued with the product and the acceptance time', async () => {
    const { respond } = pendingFetch()
    renderWithProviders(
      <>
        <CreateProbe />
        <JobList />
      </>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Create' }))
    respond(jsonResponse({ job_id: 'job_abc' }, 202))

    await waitFor(() => expect(storedJobs()).toHaveLength(1))
    expect(storedJobs()[0]).toEqual({
      jobId: 'job_abc',
      status: 'queued',
      progress: 0,
      createdAt: '2026-12-11T10:00:00.000Z',
      error: null,
      productId: 'ast_00001',
      productName: 'Oak chair',
      label: 'Oak chair (ast_00001)',
      serverState: 'live',
    })
  })

  it('sends one request while the first is still in flight', async () => {
    const { fetchMock } = pendingFetch()
    renderWithProviders(<CreateProbe />)

    const button = screen.getByRole('button', { name: 'Create' })
    fireEvent.click(button)
    fireEvent.click(button)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
  })

  it('tracks nothing when the server refuses the job', async () => {
    const fetchMock = vi.fn(async () => errorResponse(500))
    vi.stubGlobal('fetch', fetchMock)
    renderWithProviders(
      <>
        <CreateProbe />
        <JobList />
      </>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Create' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Create' })).not.toBeDisabled(),
    )
    expect(storedJobs()).toEqual([])
  })
})
