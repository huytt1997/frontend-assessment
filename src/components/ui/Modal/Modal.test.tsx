import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'

const TITLE = 'Edit project'
const DESCRIPTION = 'Rename the project'

function renderModal(overrides: Partial<ComponentProps<typeof Modal>> = {}) {
  const onClose = vi.fn()
  const result = render(
    <Modal
      open
      onClose={onClose}
      title={TITLE}
      description={DESCRIPTION}
      footer={<button type="button">Save</button>}
      {...overrides}
    >
      <input aria-label="Name" />
    </Modal>,
  )
  return { ...result, onClose, user: userEvent.setup() }
}

describe('Modal', () => {
  it('is a labelled dialog that traps focus', async () => {
    const { container, user } = renderModal()

    const dialog = screen.getByRole('dialog', { name: TITLE })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleDescription(DESCRIPTION)
    expect(container).not.toContainElement(dialog)

    const close = screen.getByRole('button', { name: 'Close dialog' })
    const name = screen.getByRole('textbox', { name: 'Name' })
    const save = screen.getByRole('button', { name: 'Save' })
    expect(close).toHaveFocus()

    await user.tab()
    expect(name).toHaveFocus()
    await user.tab()
    expect(save).toHaveFocus()
    await user.tab()
    expect(close).toHaveFocus()

    await user.tab({ shift: true })
    expect(save).toHaveFocus()
  })

  it('closes via escape, button and backdrop', async () => {
    const { onClose, user } = renderModal()

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Close dialog' }))
    expect(onClose).toHaveBeenCalledTimes(2)

    await user.click(screen.getByTestId('modal-backdrop'))
    expect(onClose).toHaveBeenCalledTimes(3)

    // A click inside the panel is not a backdrop click.
    await user.click(screen.getByRole('heading', { name: TITLE }))
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('does not close on an escape a child already handled', async () => {
    const onClose = vi.fn()
    const user = userEvent.setup()
    render(
      <Modal open onClose={onClose} title={TITLE}>
        <input
          aria-label="Search"
          onKeyDown={(event) => {
            if (event.key === 'Escape') event.preventDefault()
          }}
        />
      </Modal>,
    )

    await user.click(screen.getByRole('textbox', { name: 'Search' }))
    await user.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Close dialog' }))
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('respects closeOnBackdrop false', async () => {
    const { onClose, user } = renderModal({ closeOnBackdrop: false })

    await user.click(screen.getByTestId('modal-backdrop'))
    expect(onClose).not.toHaveBeenCalled()

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
