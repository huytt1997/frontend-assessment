import type { DateInput } from './types'

// Returns a Date for a valid input, or null when the input is not a real date.
export function toDate(value: DateInput): Date | null {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}
