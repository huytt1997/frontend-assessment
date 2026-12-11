import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from '@/components/ui/Modal'
import { Dropdown } from './Dropdown'
import type { DropdownItem } from './types'

function renderDropdown() {
  const onRename = vi.fn()
  const onArchive = vi.fn()
  const onDelete = vi.fn()
  const items: DropdownItem[] = [
    { id: 'rename', label: 'Rename', onSelect: onRename },
    { id: 'duplicate', label: 'Duplicate', onSelect: vi.fn(), disabled: true },
    { id: 'archive', label: 'Archive', onSelect: onArchive },
    { id: 'delete', label: 'Delete', onSelect: onDelete, tone: 'danger' },
  ]
  render(<Dropdown label="Actions" items={items} />)
  return {
    user: userEvent.setup(),
    trigger: screen.getByRole('button', { name: 'Actions' }),
    onRename,
    onArchive,
    onDelete,
  }
}

describe('Dropdown', () => {
  it('opens and navigates with keyboard', async () => {
    const { user, trigger } = renderDropdown()

    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    trigger.focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const rename = screen.getByRole('menuitem', { name: 'Rename' })
    expect(rename).toHaveFocus()

    // The disabled Duplicate item is skipped.
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Archive' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(rename).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus()
    await user.keyboard('{Home}')
    expect(rename).toHaveFocus()
    await user.keyboard('{End}')
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus()
  })

  it('opens from ArrowUp on the trigger and focuses the last item', async () => {
    const { user, trigger } = renderDropdown()

    trigger.focus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus()
  })

  it('toggles with the trigger', async () => {
    const { user, trigger } = renderDropdown()

    await user.click(trigger)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await user.click(trigger)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('selects and closes', async () => {
    const { user, trigger, onArchive, onRename } = renderDropdown()

    await user.click(trigger)
    await user.click(screen.getByRole('menuitem', { name: 'Archive' }))
    expect(onArchive).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()

    trigger.focus()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onRename).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('escape and outside click close', async () => {
    const { user, trigger } = renderDropdown()

    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()

    await user.click(trigger)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await user.click(document.body)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('closes on Tab without trapping focus', async () => {
    const { user, trigger } = renderDropdown()

    await user.click(trigger)
    await user.tab()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('escape closes only the dropdown when it sits inside a modal', async () => {
    const onClose = vi.fn()
    const user = userEvent.setup()
    render(
      <Modal open onClose={onClose} title="Project">
        <Dropdown
          label="Actions"
          items={[{ id: 'a', label: 'Rename', onSelect: vi.fn() }]}
        />
      </Modal>,
    )

    await user.click(screen.getByRole('button', { name: 'Actions' }))
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
