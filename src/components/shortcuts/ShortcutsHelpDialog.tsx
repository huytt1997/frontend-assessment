import { Modal } from '@/components/ui/Modal'
import type { ShortcutGroup } from './types'

export type ShortcutsHelpDialogProps = {
  open: boolean
  onClose: () => void
  groups: readonly ShortcutGroup[]
}

// Built on Modal, so focus is trapped while open and returns to the opener on close.
export function ShortcutsHelpDialog({
  open,
  onClose,
  groups,
}: ShortcutsHelpDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Keyboard shortcuts"
      description="Shortcuts are paused while you type in a text field."
    >
      {groups.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No shortcuts are registered.
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <section
              key={group.scope}
              aria-label={group.scope}
              className="flex flex-col gap-2"
            >
              <h3 className="text-sm font-semibold">{group.scope}</h3>
              <dl className="flex flex-col gap-2">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4"
                  >
                    <dt>
                      <kbd className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-xs">
                        {item.label}
                      </kbd>
                    </dt>
                    <dd className="text-sm">{item.description}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </Modal>
  )
}
