import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from '@/components/ui/Modal'
import { MobileNav } from './MobileNav'
import { MOBILE_NAV_ID } from './layoutIds'

const DIALOG_TITLE = 'Stacked dialog'
const OPEN_DIALOG_LABEL = 'Open dialog'

// A Modal opened from the page while the mobile panel is open. One Escape must
// close only the dialog, which is the topmost layer.
function StackedLayout({ onModalClose }: { onModalClose: () => void }) {
  const [modalOpen, setModalOpen] = useState(false)
  return (
    <>
      <MobileNav />
      <button type="button" onClick={() => setModalOpen(true)}>
        {OPEN_DIALOG_LABEL}
      </button>
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          onModalClose()
        }}
        title={DIALOG_TITLE}
      >
        <p>Dialog body</p>
      </Modal>
    </>
  )
}

function getToggle() {
  return screen.getByRole('button', { name: 'Menu' })
}

function getPanel(): HTMLElement {
  const panel = document.getElementById(MOBILE_NAV_ID)
  if (panel === null) throw new Error(`no element with id ${MOBILE_NAV_ID}`)
  return panel
}

describe('MobileNav under a modal', () => {
  it('escape closes a modal opened above the panel and leaves the panel open', async () => {
    const onModalClose = vi.fn()
    const router = createMemoryRouter(
      [{ path: '/', element: <StackedLayout onModalClose={onModalClose} /> }],
      { initialEntries: ['/'] },
    )
    render(<RouterProvider router={router} />)
    const user = userEvent.setup()

    await user.click(getToggle())
    await user.click(screen.getByRole('button', { name: OPEN_DIALOG_LABEL }))
    expect(
      screen.getByRole('dialog', { name: DIALOG_TITLE }),
    ).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(onModalClose).toHaveBeenCalledTimes(1)
    expect(
      screen.queryByRole('dialog', { name: DIALOG_TITLE }),
    ).not.toBeInTheDocument()
    expect(getToggle()).toHaveAttribute('aria-expanded', 'true')
    expect(getPanel()).toBeVisible()
  })
})
