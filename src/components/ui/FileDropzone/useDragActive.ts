import { useRef, useState, type DragEvent } from 'react'

// The DataTransfer type reported for drags that carry files.
const FILE_DRAG_TYPE = 'Files'
const NO_DEPTH = 0
const ONE_LEVEL = 1

function carriesFiles(event: DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes(FILE_DRAG_TYPE)
}

// Tracks whether a file drag is over the zone. dragenter and dragleave also
// fire for child elements, so a depth counter keeps the state from flickering.
export function useDragActive(enabled: boolean) {
  const depth = useRef(NO_DEPTH)
  const [active, setActive] = useState(false)

  const enter = (event: DragEvent) => {
    if (!enabled || !carriesFiles(event)) return
    depth.current += ONE_LEVEL
    setActive(true)
  }

  const leave = (event: DragEvent) => {
    if (!enabled || !carriesFiles(event)) return
    depth.current = Math.max(NO_DEPTH, depth.current - ONE_LEVEL)
    if (depth.current === NO_DEPTH) setActive(false)
  }

  const reset = () => {
    depth.current = NO_DEPTH
    setActive(false)
  }

  return { active: enabled && active, enter, leave, reset }
}
