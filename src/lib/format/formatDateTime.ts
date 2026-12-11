import { DEFAULT_LOCALE, INVALID_PLACEHOLDER } from './defaults'
import { toDate } from './toDate'
import type { DateFormatOptions, DateInput } from './types'

export function formatDateTime(
  value: DateInput,
  options: DateFormatOptions = {},
): string {
  const date = toDate(value)
  if (!date) return INVALID_PLACEHOLDER
  return new Intl.DateTimeFormat(options.locale ?? DEFAULT_LOCALE, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: options.timeZone,
  }).format(date)
}
