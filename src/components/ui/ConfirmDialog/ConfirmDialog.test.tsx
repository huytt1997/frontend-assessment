import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDialog } from './ConfirmDialog'

const TITLE = 'Delete project'
const MESSAGE = 'This cannot be undone.'
const CONFIRM_FAILED = 'Could not complete this action. Try again.'

function renderDialog(
  overrides: Partial<Parameters<typeof ConfirmDialog>[0]> = {},
) {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(
    <ConfirmDialog
      open
      title={TITLE}
      message={MESSAGE}
      confirmLabel="Delete"
      cancelLabel="Keep"
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...overrides}
    />,
  )
  return { onConfirm, onCancel, user: userEvent.setup() }
}

describe('ConfirmDialog', () => {
  it('confirms and cancels', async () => {
    const { onConfirm, onCancel, user } = renderDialog()

    expect(screen.getByRole('dialog', { name: TITLE })).toHaveTextContent(
      MESSAGE,
    )

    await user.click(screen.getByRole('button', { name: 'Keep' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('handles async confirm', async () => {
    let settle: () => void = () => {}
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          settle = resolve
        }),
    )
    const { onCancel, user } = renderDialog({ onConfirm })

    const confirm = screen.getByRole('button', { name: 'Delete' })
    const cancel = screen.getByRole('button', { name: 'Keep' })
    await user.click(confirm)

    expect(confirm).toHaveAttribute('aria-busy', 'true')
    expect(cancel).toBeDisabled()

    settle()
    await waitFor(() => {
      expect(cancel).toBeEnabled()
    })
    expect(confirm).not.toHaveAttribute('aria-busy')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('stays open with error on failure', async () => {
    const onConfirm = vi.fn(() => Promise.reject(new Error('network down')))
    const { onCancel, user } = renderDialog({ onConfirm })

    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(CONFIRM_FAILED)
    expect(screen.getByRole('dialog', { name: TITLE })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Keep' })).toBeEnabled()
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('ignores escape and backdrop while a confirm is pending', async () => {
    let settle: () => void = () => {}
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          settle = resolve
        }),
    )
    const { onCancel, user } = renderDialog({ onConfirm })

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    await user.keyboard('{Escape}')
    await user.click(screen.getByTestId('modal-backdrop'))
    expect(onCancel).not.toHaveBeenCalled()

    settle()
  })
})
