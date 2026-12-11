import {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  INVALID_PLACEHOLDER,
} from './defaults'
import type { CurrencyOptions } from './types'

// An invalid currency code or locale is a programmer error and throws (Intl RangeError).
export function formatCurrency(
  amount: number,
  options: CurrencyOptions = {},
): string {
  if (!Number.isFinite(amount)) return INVALID_PLACEHOLDER
  return new Intl.NumberFormat(options.locale ?? DEFAULT_LOCALE, {
    style: 'currency',
    currency: options.currency ?? DEFAULT_CURRENCY,
  }).format(amount)
}
