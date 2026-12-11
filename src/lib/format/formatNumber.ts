import { DEFAULT_LOCALE } from './defaults'

// Thousands-grouped integer for counts such as "10,000 products".
export function formatNumber(value: number): string {
  return new Intl.NumberFormat(DEFAULT_LOCALE).format(value)
}
