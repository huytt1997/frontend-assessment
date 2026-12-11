import {
  useEffect,
  useRef,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const DROP_EFFECT_MOVE = 'move'

export type SortableItemProps = {
  label: string
  index: number
  isMoving: boolean
  instructionsId: string
  children: ReactNode
  onDragStart: (index: number) => void
  onDrop: (index: number) => void
  onHandleKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
}

export function SortableItem({
  label,
  index,
  isMoving,
  instructionsId,
  children,
  onDragStart,
  onDrop,
  onHandleKeyDown,
}: SortableItemProps) {
  const handleRef = useRef<HTMLButtonElement>(null)
  const wasMoving = useRef(false)

  // Moving a row re-inserts its DOM node, which drops focus. Refocus the handle
  // while a keyboard move is active and right after it ends.
  useEffect(() => {
    if (isMoving || wasMoving.current) {
      handleRef.current?.focus()
    }
    wasMoving.current = isMoving
  }, [isMoving, index])

  const handleDragStart = (event: DragEvent<HTMLLIElement>) => {
    // Firefox only starts a drag when some data is set.
    event.dataTransfer?.setData('text/plain', label)
    onDragStart(index)
  }

  // Preventing the default on dragover marks this row as a valid drop target.
  const handleDragOver = (event: DragEvent<HTMLLIElement>) => {
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = DROP_EFFECT_MOVE
    }
  }

  const handleDrop = (event: DragEvent<HTMLLIElement>) => {
    event.preventDefault()
    onDrop(index)
  }

  return (
    <li
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="flex items-center gap-2 border-b border-border px-3 py-2 last:border-b-0"
    >
      <Button
        ref={handleRef}
        variant="ghost"
        size="sm"
        aria-label={`Reorder ${label}`}
        aria-describedby={instructionsId}
        aria-pressed={isMoving}
        onKeyDown={onHandleKeyDown}
        leftIcon={<GripVertical size={16} />}
      />
      {children}
    </li>
  )
}
