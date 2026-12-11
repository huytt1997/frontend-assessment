import {
  BYTES_PER_UNIT,
  DEFAULT_SIZE_DECIMALS,
  FILE_SIZE_UNITS,
  INVALID_PLACEHOLDER,
} from './defaults'
import type { FileSizeOptions } from './types'

const LARGEST_UNIT = FILE_SIZE_UNITS.length - 1

// Formats a byte count with binary units (1 KB = 1024 B).
export function formatFileSize(
  bytes: number,
  options: FileSizeOptions = {},
): string {
  if (!Number.isFinite(bytes) || bytes < 0) return INVALID_PLACEHOLDER
  if (bytes < BYTES_PER_UNIT) return `${Math.round(bytes)} B`

  const decimals = options.decimals ?? DEFAULT_SIZE_DECIMALS
  let value = bytes
  let unit = 0
  while (value >= BYTES_PER_UNIT && unit < LARGEST_UNIT) {
    value /= BYTES_PER_UNIT
    unit += 1
  }

  const rounded = Number(value.toFixed(decimals))
  // Rounding can reach the next unit (1023.99 KB shows as 1024.0 KB); show it as 1 of that unit.
  if (rounded >= BYTES_PER_UNIT && unit < LARGEST_UNIT) {
    return `1 ${FILE_SIZE_UNITS[unit + 1]}`
  }
  return `${rounded} ${FILE_SIZE_UNITS[unit]}`
}
