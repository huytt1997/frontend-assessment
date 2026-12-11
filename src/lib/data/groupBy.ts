// Groups items by the key returned from getKey, preserving input order inside each group.
export function groupBy<T, K extends PropertyKey>(
  items: readonly T[],
  getKey: (item: T) => K,
): Record<K, T[]> {
  // Null-prototype object so keys such as "__proto__" are ordinary keys.
  const groups: Partial<Record<K, T[]>> = Object.create(null)
  for (const item of items) {
    const key = getKey(item)
    const group = groups[key]
    if (group) {
      group.push(item)
    } else {
      groups[key] = [item]
    }
  }
  // Only keys that occur are present at runtime; the Record type states all of K.
  return groups as Record<K, T[]>
}
