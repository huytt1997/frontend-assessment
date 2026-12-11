import { useEffect, useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from '@/components/ui/Modal'
import { Dropdown } from './Dropdown'
import type { DropdownItem } from './types'

const TRIGGER_LABEL = 'Actions'
const MODAL_TITLE = 'Keyboard shortcuts'
const OPEN_MODAL_KEY = 'o'
const MODAL_BODY_TEXT = 'Shortcut list'
const MENU_ITEM_NAME = 'Rename'

const items: readonly DropdownItem[] = [
  { id: 'rename', label: 'Rename', onSelect: () => {} },
  { id: 'archive', label: 'Archive', onSelect: () => {} },
]

// A Modal opened over an open Dropdown menu. The Modal is opened with a window
// keydown rather than a button click, because a click outside the menu would
// close the menu first and the stacked state would never be reached.
function StackedHarness({ onModalClose }: { onModalClose: () => void }) {
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === OPEN_MODAL_KEY) setModalOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <>
      <Dropdown label={TRIGGER_LABEL} items={items} />
      <Modal
        open={modalOpen}
        title={MODAL_TITLE}
        onClose={() => {
          setModalOpen(false)
          onModalClose()
        }}
      >
        <p>Shortcut list</p>
      </Modal>
    </>
  )
}

describe('Dropdown under a Modal', () => {
  it('leaves the open menu alone when Escape closes a Modal above it', async () => {
    const user = userEvent.setup()
    const onModalClose = vi.fn()
    render(<StackedHarness onModalClose={onModalClose} />)

    await user.click(screen.getByRole('button', { name: TRIGGER_LABEL }))
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await user.keyboard(OPEN_MODAL_KEY)
    expect(
      screen.getByRole('dialog', { name: MODAL_TITLE }),
    ).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(onModalClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog', { name: MODAL_TITLE })).toBeNull()
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('still closes its own menu on Escape when the Dropdown sits inside a Modal', async () => {
    const user = userEvent.setup()
    const onModalClose = vi.fn()
    render(
      <Modal open title={MODAL_TITLE} onClose={onModalClose}>
        <Dropdown label={TRIGGER_LABEL} items={items} />
      </Modal>,
    )

    await user.click(screen.getByRole('button', { name: TRIGGER_LABEL }))
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).toBeNull()
    expect(onModalClose).not.toHaveBeenCalled()
    expect(
      screen.getByRole('dialog', { name: MODAL_TITLE }),
    ).toBeInTheDocument()
  })

  it('keeps the open menu when Tab moves focus inside a Modal above it', async () => {
    const user = userEvent.setup()
    const onModalClose = vi.fn()
    render(<StackedHarness onModalClose={onModalClose} />)

    await user.click(screen.getByRole('button', { name: TRIGGER_LABEL }))
    await user.keyboard(OPEN_MODAL_KEY)
    expect(
      screen.getByRole('dialog', { name: MODAL_TITLE }),
    ).toBeInTheDocument()

    await user.tab()
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(onModalClose).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: MENU_ITEM_NAME })).toHaveFocus()
  })

  it('keeps the open menu when a click lands inside a Modal above it', async () => {
    const user = userEvent.setup()
    const onModalClose = vi.fn()
    render(<StackedHarness onModalClose={onModalClose} />)

    await user.click(screen.getByRole('button', { name: TRIGGER_LABEL }))
    await user.keyboard(OPEN_MODAL_KEY)
    expect(
      screen.getByRole('dialog', { name: MODAL_TITLE }),
    ).toBeInTheDocument()

    await user.click(screen.getByText(MODAL_BODY_TEXT))
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(onModalClose).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: MENU_ITEM_NAME })).toHaveFocus()
  })
})
