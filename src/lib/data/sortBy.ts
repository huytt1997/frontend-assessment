import { DEFAULT_LOCALE } from '@/lib/format'
import type { SortDirection, SortValue } from './types'

// Numeric collation so 'item2' sorts before 'item10'.
const COLLATOR = new Intl.Collator(DEFAULT_LOCALE, { numeric: true })

// Returns a new sorted array; the input is not mutated. The sort is stable, and
// null or undefined values always sort last, whatever the direction.
export function sortBy<T>(
  items: readonly T[],
  getValue: (item: T) => SortValue,
  direction: SortDirection = 'asc',
): T[] {
  const sign = direction === 'desc' ? -1 : 1
  return items
    .map((item) => ({ item, value: getValue(item) }))
    .sort((a, b) => compareValues(a.value, b.value, sign))
    .map(({ item }) => item)
}

function compareValues(a: SortValue, b: SortValue, sign: number): number {
  if (isNullish(a) || isNullish(b)) {
    if (isNullish(a) && isNullish(b)) return 0
    return isNullish(a) ? 1 : -1
  }
  return sign * compareDefined(a, b)
}

function compareDefined(
  a: string | number | Date,
  b: string | number | Date,
): number {
  const x = a instanceof Date ? a.getTime() : a
  const y = b instanceof Date ? b.getTime() : b
  if (typeof x === 'number' && typeof y === 'number') return x - y
  return COLLATOR.compare(String(x), String(y))
}

function isNullish(value: SortValue): value is null | undefined {
  return value === null || value === undefined
}
