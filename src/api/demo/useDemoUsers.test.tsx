import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../errors'
import { useDemoUsers } from './useDemoUsers'

const USERS = [
  {
    id: 1,
    name: 'Ada Example',
    email: 'ada@example.com',
    role: 'admin',
    createdAt: '2026-01-02T03:04:05.000Z',
  },
]

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function renderUsersHook() {
  // Retries off so failure tests settle immediately and stay deterministic.
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  function wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
  return renderHook(() => useDemoUsers(), { wrapper })
}

describe('useDemoUsers', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads users', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(USERS))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderUsersHook()

    expect(result.current.isPending).toBe(true)
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(USERS)
    expect(fetchMock.mock.calls[0][0]).toBe('/mock-api/users.json')
  })

  it('exposes api errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(jsonResponse({ message: 'Fixture missing' }, 404)),
    )

    const { result } = renderUsersHook()

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error).toBeInstanceOf(ApiError)
    expect(result.current.error).toMatchObject({
      kind: 'http',
      status: 404,
      message: 'Fixture missing',
    })
  })
})
