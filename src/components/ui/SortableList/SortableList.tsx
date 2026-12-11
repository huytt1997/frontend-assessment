import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { moveItem } from '@/lib/data/moveItem'
import {
  CANCELLED_MESSAGE,
  INSTRUCTIONS,
  droppedMessage,
  movedMessage,
  pickedUpMessage,
} from './announcements'
import { resolveKeyboardAction } from './keyboardActions'
import { SortableItem } from './SortableItem'
import { useKeyboardReorder } from './useKeyboardReorder'

export type SortableListProps<T> = {
  items: readonly T[]
  getKey: (item: T) => string
  getLabel: (item: T) => string
  renderItem: (item: T) => ReactNode
  onReorder: (items: T[]) => void
  label: string
}

// Reorders a list by pointer drag and drop, or by keyboard: a handle picks the
// row up, arrow keys move it, Space or Enter drops, Escape cancels. Every
// committed move goes through onReorder.
export function SortableList<T>({
  items,
  getKey,
  getLabel,
  renderItem,
  onReorder,
  label,
}: SortableListProps<T>) {
  const instructionsId = useId()
  // Index of the row being dragged. Only one drag runs at a time.
  const dragFrom = useRef<number | null>(null)
  const keyboard = useKeyboardReorder()
  const [announcement, setAnnouncement] = useState('')

  const keys = items.map(getKey)
  const activeOrigin = keyboard.session
    ? keys.indexOf(keyboard.session.key)
    : -1
  const session = activeOrigin >= 0 ? keyboard.session : null
  const displayed = session
    ? moveItem(items, activeOrigin, session.target)
    : items
  const total = items.length

  const handleDrop = (targetIndex: number) => {
    const fromIndex = dragFrom.current
    dragFrom.current = null
    if (fromIndex === null || fromIndex === targetIndex) {
      return
    }
    onReorder(moveItem(items, fromIndex, targetIndex))
    setAnnouncement(
      movedMessage(getLabel(items[fromIndex]), targetIndex + 1, total),
    )
  }

  const handleHandleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    rowKey: string,
  ) => {
    const action = resolveKeyboardAction({
      key: event.key,
      rowKey,
      session,
      total,
    })
    if (action.type === 'ignore') {
      return
    }
    event.preventDefault()

    const origin = keys.indexOf(rowKey)
    if (origin < 0) {
      return
    }
    const itemLabel = getLabel(items[origin])

    switch (action.type) {
      case 'pickUp':
        keyboard.start(rowKey, origin)
        setAnnouncement(pickedUpMessage(itemLabel, origin + 1, total))
        return
      case 'move':
        if (!session || action.target === session.target) {
          return
        }
        keyboard.moveTo(action.target)
        setAnnouncement(movedMessage(itemLabel, action.target + 1, total))
        return
      case 'drop':
        if (session && session.target !== origin) {
          onReorder(moveItem(items, origin, session.target))
        }
        keyboard.end()
        setAnnouncement(droppedMessage(itemLabel))
        return
      case 'cancel':
        keyboard.end()
        setAnnouncement(CANCELLED_MESSAGE)
        return
    }
  }

  return (
    <>
      <p id={instructionsId} className="sr-only">
        {INSTRUCTIONS}
      </p>
      <ul
        aria-label={label}
        className="flex flex-col rounded-md border border-border"
      >
        {displayed.map((item, position) => {
          const rowKey = getKey(item)
          return (
            <SortableItem
              key={rowKey}
              label={getLabel(item)}
              index={position}
              isMoving={session?.key === rowKey}
              instructionsId={instructionsId}
              onDragStart={(from) => {
                dragFrom.current = from
              }}
              onDrop={handleDrop}
              onHandleKeyDown={(event) => handleHandleKeyDown(event, rowKey)}
            >
              {renderItem(item)}
            </SortableItem>
          )
        })}
      </ul>
      <div aria-live="assertive" className="sr-only">
        {announcement}
      </div>
    </>
  )
}
