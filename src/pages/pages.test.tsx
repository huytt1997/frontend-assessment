import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { AppProviders } from '@/providers/AppProviders'
import { routes } from '@/routes/routes'

function Boom(): never {
  throw new Error('boom')
}

// Renders the real route table at `path` inside the app providers.
function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const result = render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return { ...result, router }
}

describe('pages', () => {
  it('renders each Phiro route', async () => {
    const catalog = renderAt('/')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Catalog' }),
    ).toBeInTheDocument()
    catalog.unmount()

    const jobs = renderAt('/jobs')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Jobs' }),
    ).toBeInTheDocument()
    jobs.unmount()

    renderAt('/products/ast_00001')
    expect(
      await screen.findByRole('heading', { level: 1, name: /ast_00001/ }),
    ).toBeInTheDocument()
  })

  it('retired starter-kit and unknown routes render Not Found', async () => {
    const oldAndUnknownPaths = [
      '/components',
      '/components/button',
      '/examples/data',
      '/examples/form',
      '/no-such-page',
    ]
    for (const path of oldAndUnknownPaths) {
      const { unmount } = renderAt(path)

      expect(
        await screen.findByRole('heading', {
          level: 1,
          name: 'Page not found',
        }),
      ).toBeInTheDocument()
      unmount()
    }
  })

  it('unknown route renders not found', async () => {
    renderAt('/no-such-page')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute(
      'href',
      '/',
    )
    // NotFound renders inside the shared layout, so the main nav is still there.
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })

  it('route errors render the error page', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    // The real root route (with its errorElement) plus one child that throws.
    const [rootRoute] = routes
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: rootRoute.element,
          errorElement: rootRoute.errorElement,
          children: [
            ...(rootRoute.children ?? []),
            { path: '/boom', element: <Boom /> },
          ],
        },
      ],
      { initialEntries: ['/boom'] },
    )
    render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    )

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'This page could not be shown',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute(
      'href',
      '/',
    )
    expect(errorSpy).toHaveBeenCalledWith(
      '[RouteErrorPage] route render failed',
      {
        name: 'Error',
        message: 'boom',
      },
    )
  })
})
