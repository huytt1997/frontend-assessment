import { act, render, screen, within } from '@testing-library/react'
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
  it('home renders in layout with active nav', async () => {
    renderAt('/')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'React Starter Kit',
      }),
    ).toBeInTheDocument()

    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(
      within(nav).getByRole('link', { name: 'Components' }),
    ).not.toHaveAttribute('aria-current')
    expect(
      within(nav).getByRole('link', { name: 'Data example' }),
    ).toBeInTheDocument()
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

describe('showcase', () => {
  it('showcase index and demo routes', async () => {
    const index = renderAt('/components')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Components' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Button' })).toHaveAttribute(
      'href',
      '/components/button',
    )
    index.unmount()

    const demo = renderAt('/components/button')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Button' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Variants' }),
    ).toBeInTheDocument()
    const crumbs = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(
      within(crumbs).getByRole('link', { name: 'Components' }),
    ).toHaveAttribute('href', '/components')
    demo.unmount()

    renderAt('/components/nope')

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Demo not found' }),
    ).toBeInTheDocument()
  })

  // Moving straight from one demo to another must show the new demo.
  it('switching between demos shows the new demo', async () => {
    const { router } = renderAt('/components/button')
    await screen.findByRole('heading', { level: 2, name: 'Variants' })
    await act(() => router.navigate('/components/input'))
    await screen.findByRole('heading', { level: 2, name: 'Text input states' })
  })
})
