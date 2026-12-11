import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/test/render'
import { DataExamplePage } from './DataExamplePage'

const USERS = [
  {
    id: 1,
    name: 'Ada Example',
    email: 'ada@example.com',
    role: 'admin',
    createdAt: '2026-01-05T09:00:00.000Z',
  },
  {
    id: 2,
    name: 'Grace Sample',
    email: 'grace@example.com',
    role: 'editor',
    createdAt: '2026-01-12T14:30:00.000Z',
  },
]

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('DataExamplePage', () => {
  it('loading then success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(USERS)))

    renderWithProviders(<DataExamplePage />)

    expect(screen.getByText('Loading users')).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 3, name: 'Ada Example' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: 'Grace Sample' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Admin')).toBeInTheDocument()
    expect(screen.queryByText('Loading users')).not.toBeInTheDocument()
  })

  it('empty state', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([])))

    renderWithProviders(<DataExamplePage />)

    expect(
      await screen.findByRole('heading', { level: 2, name: 'No users yet' }),
    ).toBeInTheDocument()
  })

  it('error then retry', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: 'server down' }, 500))
      .mockResolvedValueOnce(jsonResponse(USERS))
    vi.stubGlobal('fetch', fetchMock)

    const { user } = renderWithProviders(<DataExamplePage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Users could not be loaded',
    )

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('heading', { level: 3, name: 'Ada Example' }),
    ).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
