import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { trackedJob } from '@/api/jobs/jobTestApi'
import { withJobsApp } from '@/api/jobs/withJobsApp'
import type { TrackedJob } from '@/types/jobs'
import { JobList } from './JobList'

function renderList(jobs: TrackedJob[]) {
  return render(withJobsApp(<JobList jobs={jobs} />, jobs))
}

function rowIds(): string[] {
  return within(screen.getByRole('list', { name: 'Tracked jobs' }))
    .getAllByRole('listitem')
    .map((row) => row.textContent ?? '')
    .map((text) => text.match(/job_\d+/)?.[0] ?? '')
}

function liveAnnouncement(): string {
  return document.querySelector('[aria-live="polite"]')?.textContent ?? ''
}

describe('JobList', () => {
  it('lists the newest job first', () => {
    const jobs = [
      trackedJob({ jobId: 'job_1', createdAt: '2026-12-11T09:00:00Z' }),
      trackedJob({ jobId: 'job_2', createdAt: '2026-12-11T11:00:00Z' }),
    ]
    renderList(jobs)

    expect(rowIds()).toEqual(['job_2', 'job_1'])
  })

  it('announces status transitions only, not progress ticks', () => {
    const start = [
      trackedJob({ jobId: 'job_1', status: 'running', progress: 10 }),
      trackedJob({ jobId: 'job_2', status: 'queued' }),
    ]
    const { rerender } = renderList(start)
    expect(liveAnnouncement()).toBe('')

    const progressTick = start.map((job) =>
      job.jobId === 'job_1' ? { ...job, progress: 42 } : job,
    )
    rerender(withJobsApp(<JobList jobs={progressTick} />, progressTick))
    expect(liveAnnouncement()).toBe('')

    const completed = progressTick.map((job) =>
      job.jobId === 'job_1'
        ? { ...job, status: 'done' as const, progress: 100 }
        : job,
    )
    rerender(withJobsApp(<JobList jobs={completed} />, completed))
    expect(liveAnnouncement()).toBe('Job job_1 completed')
  })
})
