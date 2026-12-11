import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent } from '@testing-library/react'
import {
  errorResponse,
  jsonResponse,
} from '@/components/catalog/catalogTestApi'
import { ToastProvider } from '@/components/ui/Toast'
import { renderWithProviders, screen, waitFor } from '@/test/render'
import {
  pendingFetch,
  rateLimitedResponse,
  storedJobs,
} from '@/api/jobs/jobTestApi'
import { CreateJobPanel } from './CreateJobPanel'

const BUTTON_NAME = 'Create 360° Product View'
const VIEW_STATUS_LINK = 'View job status'

function renderPanel(productName: string | null = 'Oak chair') {
  return renderWithProviders(
    <ToastProvider>
      <CreateJobPanel productId="ast_00001" productName={productName} />
    </ToastProvider>,
  )
}

function stubFetch(respond: () => Response | Promise<Response>) {
  const fetchMock = vi.fn<
    (url: string, init?: RequestInit) => Promise<Response>
  >(async () => respond())
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// The label sent in the first POST body.
function sentLabel(fetchMock: ReturnType<typeof stubFetch>): unknown {
  const [, init] = fetchMock.mock.calls[0] ?? []
  return JSON.parse(String(init?.body)).label
}

describe('CreateJobPanel', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends one request with the product label', async () => {
    const fetchMock = stubFetch(() => jsonResponse({ job_id: 'job_abc' }, 202))
    renderPanel()

    const button = screen.getByRole('button', { name: BUTTON_NAME })
    fireEvent.click(button)
    fireEvent.click(button)

    expect(
      await screen.findByText('Request accepted. Job job_abc is queued.'),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(sentLabel(fetchMock)).toBe('Oak chair (ast_00001)')
  })

  it('sends the id alone as the label when the name is unknown', async () => {
    const fetchMock = stubFetch(() => jsonResponse({ job_id: 'job_abc' }, 202))
    renderPanel(null)

    fireEvent.click(screen.getByRole('button', { name: BUTTON_NAME }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(sentLabel(fetchMock)).toBe('ast_00001')
  })

  it('is disabled until the backend answers', async () => {
    const { respond } = pendingFetch()
    renderPanel()

    fireEvent.click(screen.getByRole('button', { name: BUTTON_NAME }))

    await waitFor(() =>
      expect(screen.getByRole('button', { name: BUTTON_NAME })).toBeDisabled(),
    )
    expect(screen.getByRole('button', { name: BUTTON_NAME })).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(screen.getByText('Sending request…')).toBeInTheDocument()

    respond(jsonResponse({ job_id: 'job_abc' }, 202))

    await waitFor(() =>
      expect(screen.getByRole('button', { name: BUTTON_NAME })).toBeEnabled(),
    )
  })

  it('acknowledges acceptance immediately', async () => {
    stubFetch(() => jsonResponse({ job_id: 'job_abc' }, 202))
    renderPanel()

    fireEvent.click(screen.getByRole('button', { name: BUTTON_NAME }))

    expect(
      await screen.findByText('Request accepted. Job job_abc is queued.'),
    ).toBeInTheDocument()
    expect(await screen.findByText('Job accepted')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: VIEW_STATUS_LINK }),
    ).toHaveAttribute('href', '/jobs')
  })

  it.each([
    {
      failure: 'a rate limit',
      respond: () => rateLimitedResponse('5'),
      message: 'The server is busy. Try again in 5 seconds.',
    },
    {
      failure: 'a server error',
      respond: () => errorResponse(500),
      message: 'Could not start the job',
    },
    {
      failure: 'a network error',
      respond: () => {
        throw new TypeError('Failed to fetch')
      },
      message: 'Could not start the job',
    },
  ])('shows $failure and tracks nothing', async ({ respond, message }) => {
    stubFetch(respond)
    renderPanel()

    fireEvent.click(screen.getByRole('button', { name: BUTTON_NAME }))

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    await waitFor(() =>
      expect(screen.getByRole('button', { name: BUTTON_NAME })).toBeEnabled(),
    )
    expect(storedJobs()).toEqual([])
  })

  it('always links to the job status page', () => {
    renderPanel()

    expect(
      screen.getByRole('link', { name: VIEW_STATUS_LINK }),
    ).toHaveAttribute('href', '/jobs')
  })
})
