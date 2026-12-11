import { DEFAULT_ELLIPSIS } from './defaults'

// Truncates to at most maxLength UTF-16 code units, ellipsis included.
export function truncateText(
  text: string,
  maxLength: number,
  ellipsis: string = DEFAULT_ELLIPSIS,
): string {
  if (maxLength <= 0) return ''
  if (text.length <= maxLength) return text
  if (maxLength <= ellipsis.length) return text.slice(0, maxLength)
  return text.slice(0, maxLength - ellipsis.length) + ellipsis
}
