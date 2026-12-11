// Shared defaults for the formatting utilities. Named here so every formatter
// uses the same placeholder, locale and currency.
export const DEFAULT_LOCALE = 'en-US'
export const DEFAULT_CURRENCY = 'USD'
// Shown in place of a value that cannot be formatted (invalid date, NaN, ...).
export const INVALID_PLACEHOLDER = '—'
// Default ellipsis appended by truncateText.
export const DEFAULT_ELLIPSIS = '…'
// Binary units: 1 KB = 1024 B.
export const BYTES_PER_UNIT = 1024
export const FILE_SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const
export const DEFAULT_SIZE_DECIMALS = 1
