import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useOnKeyPress } from '@/hooks/useOnKeyPress'
import { cn } from '@/lib/cn'
import type { Size } from '@/types/ui'
import {
  modalBackdropClasses,
  modalPanelClasses,
  modalSizeClasses,
} from './modalStyles'
import { isTopmostOverlay, pushOverlay, removeOverlay } from './overlayStack'
import { useBodyScrollLock } from './useBodyScrollLock'
import { useFocusTrap } from './useFocusTrap'

const ESCAPE_KEY = 'Escape'

export type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: Size
  closeOnBackdrop?: boolean
  initialFocusRef?: RefObject<HTMLElement | null>
}

// Renders into document.body with role="dialog" and aria-modal. Escape, the close
// button and a backdrop click call onClose. Focus is trapped while open (see
// useFocusTrap) and the page behind it does not scroll (see useBodyScrollLock).
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
  initialFocusRef,
}: ModalProps) {
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const [overlayId] = useState(() => Symbol('Modal'))
  const isTopmost = () => isTopmostOverlay(overlayId)

  useEffect(() => {
    if (!open) return
    pushOverlay(overlayId)
    return () => {
      removeOverlay(overlayId)
    }
  }, [open, overlayId])

  useFocusTrap({
    enabled: open,
    containerRef: panelRef,
    initialFocusRef,
    isTopmost,
  })
  useBodyScrollLock(open)
  useOnKeyPress(
    ESCAPE_KEY,
    (event) => {
      // Only the topmost open overlay closes; a dialog stacked under it stays open.
      if (!isTopmost()) return
      // A child that already handled Escape (SearchInput clears itself) keeps the dialog open.
      if (event.defaultPrevented) return
      onClose()
    },
    { enabled: open },
  )

  if (!open) return null

  const handleBackdropClick = () => {
    if (closeOnBackdrop) onClose()
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        data-testid="modal-backdrop"
        className={modalBackdropClasses}
        onClick={handleBackdropClick}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(modalPanelClasses, modalSizeClasses[size])}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="text-sm text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Close dialog"
            onClick={() => {
              onClose()
            }}
          >
            <X aria-hidden="true" size={16} />
          </Button>
        </div>
        {children ? <div className="mt-4">{children}</div> : null}
        {footer ? (
          <div className="mt-6 flex justify-end gap-2">{footer}</div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
