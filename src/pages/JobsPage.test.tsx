import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { trackedJob } from '@/api/jobs/jobTestApi'
import { withJobsApp } from '@/api/jobs/withJobsApp'
import { paths } from '@/routes/paths'
import { JobsPage } from './JobsPage'

describe('JobsPage', () => {
  it('shows the empty state with a link to the catalog', () => {
    render(withJobsApp(<JobsPage />, []))

    expect(
      screen.getByRole('heading', { level: 1, name: 'Jobs' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'No jobs yet' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Browse the catalog' }),
    ).toHaveAttribute('href', paths.catalog)
  })

  it('summarises the jobs by status', () => {
    const jobs = [
      trackedJob({ jobId: 'job_1', status: 'queued' }),
      trackedJob({ jobId: 'job_2', status: 'running' }),
      trackedJob({ jobId: 'job_3', status: 'running' }),
      trackedJob({ jobId: 'job_4', status: 'done', progress: 100 }),
      trackedJob({ jobId: 'job_5', status: 'done', progress: 100 }),
      trackedJob({ jobId: 'job_6', status: 'done', progress: 100 }),
    ]
    render(withJobsApp(<JobsPage />, jobs))

    expect(
      screen.getByText('1 queued · 2 in progress · 3 completed'),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
  })
})
