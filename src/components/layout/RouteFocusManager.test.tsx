import { act, render, screen } from '@testing-library/react'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { getEnv } from '@/config/env'
import { RouteFocusManager } from './RouteFocusManager'
import { MAIN_CONTENT_ID } from './layoutIds'

// Mirrors AppLayout: the manager sits beside <main>, and each page renders its own h1.
function ShellLayout() {
  return (
    <>
      <RouteFocusManager />
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        <Outlet />
      </main>
    </>
  )
}

function renderRoutes(initialPath: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <ShellLayout />,
        children: [
          { index: true, element: <h1>Home</h1> },
          { path: 'components', element: <h1>Components</h1> },
          { path: 'blank', element: <p>No heading here</p> },
        ],
      },
    ],
    { initialEntries: [initialPath] },
  )
  render(<RouterProvider router={router} />)
  return router
}

const { appName } = getEnv()

describe('RouteFocusManager', () => {
  afterEach(() => {
    document.title = ''
  })

  it('moves focus and announces on navigation', async () => {
    const router = renderRoutes('/')
    expect(screen.getByRole('main')).not.toHaveFocus()

    await act(() => router.navigate('/components'))

    expect(screen.getByRole('main')).toHaveFocus()
    expect(document.title).toBe(`Components · ${appName}`)
    expect(screen.getByText('Navigated to Components')).toBeInTheDocument()
  })

  it('does not move focus on first render', () => {
    renderRoutes('/components')

    expect(screen.getByRole('main')).not.toHaveFocus()
    expect(screen.queryByText(/^Navigated to/)).not.toBeInTheDocument()
  })

  it('sets the document title on first render from the page heading', () => {
    renderRoutes('/components')

    expect(document.title).toBe(`Components · ${appName}`)
  })

  it('falls back to the app name when the page has no heading', async () => {
    const router = renderRoutes('/')

    await act(() => router.navigate('/blank'))

    expect(document.title).toBe(appName)
    expect(screen.getByText(`Navigated to ${appName}`)).toBeInTheDocument()
  })
})
