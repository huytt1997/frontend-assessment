import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, fireEvent, within } from '@testing-library/react'
import { fakeStreams, trackedJob, wireJob } from '@/api/jobs/jobTestApi'
import { JobsProvider } from './JobsProvider'
import { useTrackedJobs } from './useTrackedJobs'

// Shows the registry and tracks one new job when the button is pressed.
function RegistryProbe() {
  const { jobs, dispatch } = useTrackedJobs()
  return (
    <>
      <button
        type="button"
        onClick={() =>
          dispatch({ type: 'tracked', job: trackedJob({ jobId: 'job_new' }) })
        }
      >
        Track
      </button>
      <ul aria-label="Tracked jobs">
        {jobs.map((job) => (
          <li key={job.jobId}>{job.jobId}</li>
        ))}
      </ul>
    </>
  )
}

function jobIds() {
  return within(screen.getByRole('list', { name: 'Tracked jobs' }))
    .queryAllByRole('listitem')
    .map((item) => item.textContent)
}

describe('JobsProvider', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('persists tracked jobs across remounts', () => {
    const first = render(
      <JobsProvider>
        <RegistryProbe />
      </JobsProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    expect(jobIds()).toEqual(['job_new'])
    first.unmount()

    render(
      <JobsProvider>
        <RegistryProbe />
      </JobsProvider>,
    )

    expect(jobIds()).toEqual(['job_new'])
  })

  it('loads the jobs stored before mount', () => {
    localStorage.setItem(
      'phiro.trackedJobs',
      JSON.stringify({ version: 1, jobs: [trackedJob({ jobId: 'job_old' })] }),
    )

    render(
      <JobsProvider>
        <RegistryProbe />
      </JobsProvider>,
    )

    expect(jobIds()).toEqual(['job_old'])
  })

  it('shows the initial jobs when they are supplied', () => {
    render(
      <JobsProvider initialJobs={[trackedJob({ jobId: 'job_seed' })]}>
        <RegistryProbe />
      </JobsProvider>,
    )

    expect(jobIds()).toEqual(['job_seed'])
  })

  it('throws a descriptive error when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => render(<RegistryProbe />)).toThrow(/JobsProvider/)
  })
})

// Shows each job's status and progress as text, so the test reads what the user would see.
function StatusProbe() {
  const { jobs } = useTrackedJobs()
  return (
    <ul aria-label="Job statuses">
      {jobs.map((job) => (
        <li key={job.jobId}>{`${job.status} ${job.progress}`}</li>
      ))}
    </ul>
  )
}

describe('JobsProvider live updates', () => {
  it('applies snapshots from the job streams to the registry', () => {
    const { streams, factory } = fakeStreams()
    render(
      <JobsProvider
        initialJobs={[trackedJob({ jobId: 'job_live' })]}
        createEventSource={factory}
      >
        <StatusProbe />
      </JobsProvider>,
    )

    act(() => streams[0]?.emitStatus(wireJob('job_live', 'running', 42)))

    expect(screen.getByRole('listitem')).toHaveTextContent('running 42')
  })
})
