import { afterEach, describe, expect, it, vi } from 'vitest'
import { createJob } from './jobsApi'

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
