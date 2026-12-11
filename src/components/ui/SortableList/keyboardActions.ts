import type { KeyboardReorderSession } from './useKeyboardReorder'

const KEY_SPACE = ' '
const KEY_ENTER = 'Enter'
const KEY_ARROW_UP = 'ArrowUp'
const KEY_ARROW_DOWN = 'ArrowDown'
const KEY_ESCAPE = 'Escape'

export type KeyboardAction =
  | { type: 'ignore' }
  | { type: 'pickUp' }
  | { type: 'move'; target: number }
  | { type: 'drop' }
  | { type: 'cancel' }

export type ResolveKeyboardInput = {
  key: string
  rowKey: string
  session: KeyboardReorderSession | null
  total: number
}

function clampIndex(index: number, length: number): number {
  return Math.min(Math.max(index, 0), length - 1)
}

// Maps a key press on a row handle to a reorder action. Pure, so the key rules
// are tested without rendering.
export function resolveKeyboardAction({
  key,
  rowKey,
  session,
  total,
}: ResolveKeyboardInput): KeyboardAction {
  if (!session) {
    return key === KEY_SPACE || key === KEY_ENTER
      ? { type: 'pickUp' }
      : { type: 'ignore' }
  }

  // Only the picked row responds while a move is active.
  if (rowKey !== session.key) {
    return { type: 'ignore' }
  }

  switch (key) {
    case KEY_ARROW_UP:
      return { type: 'move', target: clampIndex(session.target - 1, total) }
    case KEY_ARROW_DOWN:
      return { type: 'move', target: clampIndex(session.target + 1, total) }
    case KEY_SPACE:
    case KEY_ENTER:
      return { type: 'drop' }
    case KEY_ESCAPE:
      return { type: 'cancel' }
    default:
      return { type: 'ignore' }
  }
}
