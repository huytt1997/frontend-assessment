import { useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

const DEFAULT_CONFIRM_LABEL = 'Confirm'
const DEFAULT_CANCEL_LABEL = 'Cancel'
const CONFIRM_FAILED_MESSAGE = 'Could not complete this action. Try again.'

export type ConfirmDialogProps = {
  open: boolean
  title: string
  message: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'default' | 'danger'
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

// Cancel receives initial focus, so a stray Enter does not confirm a destructive action.
// While onConfirm is pending the dialog cannot be dismissed. A rejected onConfirm
// keeps it open with an inline alert.
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = DEFAULT_CONFIRM_LABEL,
  cancelLabel = DEFAULT_CANCEL_LABEL,
  tone = 'default',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  const [isPending, setIsPending] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  const handleConfirm = async () => {
    setIsPending(true)
    setHasFailed(false)
    try {
      await onConfirm()
    } catch {
      // Handled: the failure is shown inline and the dialog stays open for a retry.
      setHasFailed(true)
    } finally {
      setIsPending(false)
    }
  }

  const handleCancel = () => {
    if (isPending) return
    setHasFailed(false)
    onCancel()
  }

  return (
    <Modal
      open={open}
      onClose={handleCancel}
      title={title}
      closeOnBackdrop={!isPending}
      initialFocusRef={cancelRef}
      footer={
        <>
          <Button
            ref={cancelRef}
            variant="outline"
            disabled={isPending}
            onClick={handleCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            loading={isPending}
            onClick={() => {
              void handleConfirm()
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3 text-sm text-muted-foreground">
        <div>{message}</div>
        {hasFailed ? (
          <p role="alert" className="text-danger">
            {CONFIRM_FAILED_MESSAGE}
          </p>
        ) : null}
      </div>
    </Modal>
  )
}
