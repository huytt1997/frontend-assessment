// Messages for the assertive live region. Positions are 1-based for screen readers.

export function pickedUpMessage(
  label: string,
  position: number,
  total: number,
) {
  return `Picked up ${label}. Position ${position} of ${total}.`
}

export function movedMessage(label: string, position: number, total: number) {
  return `${label} moved to position ${position} of ${total}.`
}

export function droppedMessage(label: string) {
  return `${label} dropped.`
}

export const CANCELLED_MESSAGE = 'Reorder cancelled.'

export const INSTRUCTIONS =
  'Press Space or Enter to pick up. Use the arrow keys to move, then Space or Enter to drop. Press Escape to cancel.'
