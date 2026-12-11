import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from './Modal'

const EDIT_TITLE = 'Edit project'
const DISCARD_TITLE = 'Discard changes?'
const DISCARD_OPEN_LABEL = 'Discard'
const CONFIRM_LABEL = 'Yes, discard'
// A non-default value, so a restore that wrongly falls back to '' is also caught.
const PAGE_OVERFLOW = 'auto'
const LOCKED_OVERFLOW = 'hidden'

type StackedProps = {
  initialDiscardOpen?: boolean
}

// An outer Modal and a sibling ConfirmDialog that are open together. Confirming
// the discard closes both in one React update.
function EditWithDiscard({ initialDiscardOpen = false }: StackedProps) {
  const [editOpen, setEditOpen] = useState(true)
  const [discardOpen, setDiscardOpen] = useState(initialDiscardOpen)
  return (
    <>
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={EDIT_TITLE}
      >
        <button type="button" onClick={() => setDiscardOpen(true)}>
          {DISCARD_OPEN_LABEL}
        </button>
      </Modal>
      <ConfirmDialog
        open={discardOpen}
        title={DISCARD_TITLE}
        message="Your edits will be lost."
        confirmLabel={CONFIRM_LABEL}
        onConfirm={() => {
          setEditOpen(false)
          setDiscardOpen(false)
        }}
        onCancel={() => setDiscardOpen(false)}
      />
    </>
  )
}

describe('body scroll lock with stacked overlays', () => {
  beforeEach(() => {
    document.body.style.overflow = PAGE_OVERFLOW
  })

  it('restores the page overflow when one update closes both dialogs', async () => {
    const user = userEvent.setup()
    render(<EditWithDiscard />)
    await user.click(screen.getByRole('button', { name: DISCARD_OPEN_LABEL }))
    expect(document.body.style.overflow).toBe(LOCKED_OVERFLOW)

    await user.click(screen.getByRole('button', { name: CONFIRM_LABEL }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe(PAGE_OVERFLOW)
  })

  it('restores the page overflow when both dialogs unmount together', () => {
    const { unmount } = render(<EditWithDiscard initialDiscardOpen />)
    expect(document.body.style.overflow).toBe(LOCKED_OVERFLOW)

    unmount()

    expect(document.body.style.overflow).toBe(PAGE_OVERFLOW)
  })
})
