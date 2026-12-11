// Returns a new array with the item at `from` moved to `to`. The input is never
// mutated. Out-of-range indices return an unchanged copy, so callers never get
// a partially applied move.
export function moveItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const copy = [...items]
  const isInRange = (index: number) =>
    Number.isInteger(index) && index >= 0 && index < copy.length

  if (!isInRange(from) || !isInRange(to)) {
    return copy
  }

  const [moved] = copy.splice(from, 1)
  copy.splice(to, 0, moved)
  return copy
}
