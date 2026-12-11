import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from './Modal'

const OUTER_TITLE = 'Edit project'
const INNER_TITLE = 'Delete project?'
const OPEN_INNER_LABEL = 'Delete project'

// A Modal that opens a ConfirmDialog from inside itself, the stacking case
// that the Escape and Tab handlers must keep separate.
function StackedDialogs({
  onOuterClose,
  onInnerCancel,
}: {
  onOuterClose: () => void
  onInnerCancel: () => void
}) {
  const [innerOpen, setInnerOpen] = useState(false)
  return (
    <Modal open onClose={onOuterClose} title={OUTER_TITLE}>
      <button type="button" onClick={() => setInnerOpen(true)}>
        {OPEN_INNER_LABEL}
      </button>
      <ConfirmDialog
        open={innerOpen}
        title={INNER_TITLE}
        message="This cannot be undone."
        confirmLabel="Yes, delete"
        onConfirm={() => {}}
        onCancel={() => {
          setInnerOpen(false)
          onInnerCancel()
        }}
      />
    </Modal>
  )
}

describe('stacked overlays', () => {
  it('tabs from the inner dialog Cancel button to its Confirm button', async () => {
    const user = userEvent.setup()
    render(<StackedDialogs onOuterClose={vi.fn()} onInnerCancel={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: OPEN_INNER_LABEL }))
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    const confirm = screen.getByRole('button', { name: 'Yes, delete' })
    expect(cancel).toHaveFocus()

    await user.tab()

    expect(confirm).toHaveFocus()
  })

  it('closes only the topmost dialog on a single Escape', async () => {
    const user = userEvent.setup()
    const onOuterClose = vi.fn()
    const onInnerCancel = vi.fn()
    render(
      <StackedDialogs
        onOuterClose={onOuterClose}
        onInnerCancel={onInnerCancel}
      />,
    )

    await user.click(screen.getByRole('button', { name: OPEN_INNER_LABEL }))
    expect(
      screen.getByRole('dialog', { name: INNER_TITLE }),
    ).toBeInTheDocument()

    await user.keyboard('{Escape}')

    expect(onInnerCancel).toHaveBeenCalledTimes(1)
    expect(onOuterClose).not.toHaveBeenCalled()
    expect(
      screen.getByRole('dialog', { name: OUTER_TITLE }),
    ).toBeInTheDocument()
  })
})
