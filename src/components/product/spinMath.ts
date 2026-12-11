// Pixels of horizontal drag per frame step. A full 36-frame turn is 288 px of drag.
export const DRAG_PX_PER_FRAME = 8

export type FrameLoadState = 'pending' | 'loaded' | 'failed'

// Frames kept decoded at once: 12 around the current frame (6 behind, 5 ahead). A decoded frame
// costs roughly 15 MB on a 1920 px product image, so keeping all 36 would hold about 530 MB.
export const FRAME_RETENTION_WINDOW = 12

// Wraps any integer into [0, count). The viewer turns a full circle, so 36 wraps to 0.
// count must be at least 1.
export function wrapFrameIndex(index: number, count: number): number {
  return ((index % count) + count) % count
}

// The frames to keep decoded: `size` consecutive frames centered on `index`, wrapping around the
// turn the way rotation does. A turn shorter than the window keeps every frame.
export function frameWindow(
  index: number,
  count: number,
  size: number,
): number[] {
  if (count <= size) return Array.from({ length: count }, (_, frame) => frame)
  const behind = Math.floor(size / 2)
  return Array.from({ length: size }, (_, offset) =>
    wrapFrameIndex(index - behind + offset, count),
  )
}

// Dragging left (negative dx) advances the frame, as the product turns with the hand.
// Math.trunc counts whole steps only, so a short drag keeps the current frame.
export function frameAfterDrag(
  startIndex: number,
  dx: number,
  count: number,
): number {
  return wrapFrameIndex(startIndex - Math.trunc(dx / DRAG_PX_PER_FRAME), count)
}

// Searches outward from `index` in both directions, wrapping at the ends of the turn. Ties go
// to the lower index. Returns null when no frame has loaded yet.
export function nearestLoadedFrame(
  index: number,
  states: readonly FrameLoadState[],
): number | null {
  const count = states.length
  for (let distance = 0; distance < count; distance += 1) {
    const below = wrapFrameIndex(index - distance, count)
    const above = wrapFrameIndex(index + distance, count)
    const candidates =
      below === above ? [below] : [below, above].sort((a, b) => a - b)
    const hit = candidates.find((candidate) => states[candidate] === 'loaded')
    if (hit !== undefined) return hit
  }
  return null
}
