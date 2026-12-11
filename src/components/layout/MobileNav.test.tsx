import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { navItems } from '@/routes/navItems'
import { MobileNav } from './MobileNav'
import { MOBILE_NAV_ID } from './layoutIds'

// The toggle sits in a layout route, as it does in AppLayout, so route changes
// reach it the same way they do in the app.
function TestLayout() {
  return (
    <>
      <MobileNav />
      <Outlet />
    </>
  )
}

function renderNav(initialPaths: string[] = ['/']) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <TestLayout />,
        children: [
          { index: true, element: <p>Home page</p> },
          { path: 'components', element: <p>Components page</p> },
        ],
      },
    ],
    { initialEntries: initialPaths },
  )
  render(<RouterProvider router={router} />)
  return { router, user: userEvent.setup() }
}

function getToggle() {
  return screen.getByRole('button', { name: 'Menu' })
}

// The panel is hidden while closed, so role queries skip it. Its id is the same
// one the Menu button's aria-controls points at.
function getPanel(): HTMLElement {
  const panel = document.getElementById(MOBILE_NAV_ID)
  if (panel === null) throw new Error(`no element with id ${MOBILE_NAV_ID}`)
  return panel
}

describe('MobileNav', () => {
  it('toggles the panel', async () => {
    const { user } = renderNav()
    const toggle = getToggle()
    const panel = getPanel()

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', MOBILE_NAV_ID)
    expect(panel).not.toBeVisible()

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(panel).toBeVisible()
    for (const item of navItems) {
      expect(
        within(panel).getByRole('link', { name: item.label }),
      ).toBeInTheDocument()
    }

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(panel).not.toBeVisible()
  })

  it('escape closes and restores focus', async () => {
    const { user } = renderNav()
    const toggle = getToggle()

    await user.click(toggle)
    await user.tab()
    expect(within(getPanel()).getByRole('link', { name: 'Home' })).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(getPanel()).not.toBeVisible()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('link click closes', async () => {
    const { user, router } = renderNav()

    await user.click(getToggle())
    await user.click(
      within(getPanel()).getByRole('link', { name: 'Components' }),
    )

    expect(router.state.location.pathname).toBe('/components')
    expect(getPanel()).not.toBeVisible()
    expect(getToggle()).toHaveAttribute('aria-expanded', 'false')
  })

  it('browser back closes an open panel', async () => {
    const { user, router } = renderNav(['/', '/components'])
    expect(router.state.location.pathname).toBe('/components')

    await user.click(getToggle())
    expect(getPanel()).toBeVisible()

    await act(() => router.navigate(-1))

    expect(router.state.location.pathname).toBe('/')
    expect(getPanel()).not.toBeVisible()
  })
})
