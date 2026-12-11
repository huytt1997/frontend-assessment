import { afterEach, describe, expect, it, vi } from 'vitest'
import { cancelJob, createJob, getJob } from './jobsApi'

const DEFAULT_BASE = 'http://localhost:8000'

function stubResponse(body: unknown, status = 202) {
  const fetchMock = vi.fn<
    (url: string, init?: RequestInit) => Promise<Response>
  >(
    async () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const WIRE_JOB = {
  job_id: 'job_1',
  status: 'running',
  progress: 42,
  created_at: '2026-12-11T10:00:00Z',
  error: null,
}

describe('createJob', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('POSTs the label as JSON to the jobs endpoint and maps job_id', async () => {
    const fetchMock = stubResponse({ job_id: 'job_abc' })

    const result = await createJob('Oak chair (ast_00001)')

    expect(result).toEqual({ jobId: 'job_abc' })
    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe(`${DEFAULT_BASE}/api/jobs`)
    expect(init?.method).toBe('POST')
    expect(init?.headers).toMatchObject({ 'Content-Type': 'application/json' })
    expect(JSON.parse(String(init?.body))).toEqual({
      label: 'Oak chair (ast_00001)',
    })
  })

  it('rejects a malformed 202 body as an invalid-response error', async () => {
    stubResponse({ accepted: true })

    await expect(createJob('Oak chair (ast_00001)')).rejects.toMatchObject({
      kind: 'invalid-response',
    })
  })
})

describe('getJob', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('GETs the job and maps it to a camelCase snapshot', async () => {
    const fetchMock = stubResponse(WIRE_JOB, 200)

    const snapshot = await getJob('job_1')

    expect(snapshot).toEqual({
      jobId: 'job_1',
      status: 'running',
      progress: 42,
      createdAt: '2026-12-11T10:00:00Z',
      error: null,
    })
    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe(`${DEFAULT_BASE}/api/jobs/job_1`)
    expect(init?.method).toBe('GET')
  })

  it('encodes the job id in the path', async () => {
    const fetchMock = stubResponse({ ...WIRE_JOB, job_id: 'a/b' }, 200)

    await getJob('a/b')

    expect(fetchMock.mock.calls[0]?.[0]).toBe(`${DEFAULT_BASE}/api/jobs/a%2Fb`)
  })

  it('rejects a purged job with its 404 status', async () => {
    stubResponse({ error: { code: 'not_found', message: 'Unknown job' } }, 404)

    await expect(getJob('job_1')).rejects.toMatchObject({
      kind: 'http',
      status: 404,
    })
  })
})

describe('cancelJob', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('POSTs to the cancel endpoint and maps the cancelled job', async () => {
    const fetchMock = stubResponse(
      { ...WIRE_JOB, status: 'cancelled', progress: 19 },
      200,
    )

    const snapshot = await cancelJob('job_1')

    expect(snapshot).toMatchObject({ status: 'cancelled', progress: 19 })
    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe(`${DEFAULT_BASE}/api/jobs/job_1/cancel`)
    expect(init?.method).toBe('POST')
  })

  it('rejects a finished job with its 409 status', async () => {
    stubResponse({ error: { code: 'conflict', message: 'Already done' } }, 409)

    await expect(cancelJob('job_1')).rejects.toMatchObject({ status: 409 })
  })
})
