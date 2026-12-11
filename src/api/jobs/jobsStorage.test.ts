import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { trackedJob } from '@/api/jobs/jobTestApi'
import {
  TRACKED_JOBS_STORAGE_KEY,
  loadTrackedJobs,
  saveTrackedJobs,
} from './jobsStorage'

const STORAGE_KEY = 'phiro.trackedJobs'

describe('jobsStorage', () => {
  let warn: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('uses the phiro.trackedJobs key', () => {
    expect(TRACKED_JOBS_STORAGE_KEY).toBe(STORAGE_KEY)
  })

  it('round-trips saved jobs in the versioned envelope', () => {
    const job = trackedJob()

    saveTrackedJobs([job])

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual({
      version: 1,
      jobs: [job],
    })
    expect(loadTrackedJobs()).toEqual([job])
    expect(warn).not.toHaveBeenCalled()
  })

  it('starts empty when nothing is stored', () => {
    expect(loadTrackedJobs()).toEqual([])
    expect(warn).not.toHaveBeenCalled()
  })

  it('discards unknown versions and invalid data with a warning', () => {
    const cases = [
      JSON.stringify({ version: 2, jobs: [trackedJob()] }),
      '{not json',
      JSON.stringify({ version: 1, jobs: [{ jobId: '' }] }),
    ]
    for (const raw of cases) {
      localStorage.setItem(STORAGE_KEY, raw)

      expect(loadTrackedJobs()).toEqual([])
    }
    expect(warn).toHaveBeenCalledTimes(cases.length)
  })

  it('keeps the job in memory when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })

    expect(() => saveTrackedJobs([trackedJob()])).not.toThrow()
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('starts empty when storage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })

    expect(loadTrackedJobs()).toEqual([])
    expect(warn).toHaveBeenCalledTimes(1)
  })
})
