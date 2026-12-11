// Open Modal instances, ordered by when they opened. Only the topmost entry may act
// on Escape and Tab, so a dialog opened from inside another does not close or trap
// focus together with it. Entries are pushed and removed from effects, so the
// stack reflects what is mounted and open after each commit.
const openOverlays: symbol[] = []

export function pushOverlay(id: symbol): void {
  if (!openOverlays.includes(id)) openOverlays.push(id)
}

export function removeOverlay(id: symbol): void {
  const index = openOverlays.indexOf(id)
  if (index !== -1) openOverlays.splice(index, 1)
}

export function isTopmostOverlay(id: symbol): boolean {
  return openOverlays[openOverlays.length - 1] === id
}
