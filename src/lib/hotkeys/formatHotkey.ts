import { parseHotkey } from './parseHotkey'
import type { HotkeyPlatform } from './types'

const MAC_SYMBOLS = { ctrl: '⌃', alt: '⌥', shift: '⇧', meta: '⌘' } as const
const WORD_LABELS = {
  ctrl: 'Ctrl',
  alt: 'Alt',
  shift: 'Shift',
  meta: 'Meta',
} as const

// Display names for keys whose plain text is unclear. Single characters are uppercased.
const KEY_LABELS = new Map<string, string>([
  ['escape', 'Esc'],
  [' ', 'Space'],
  ['arrowup', 'Up'],
  ['arrowdown', 'Down'],
  ['arrowleft', 'Left'],
  ['arrowright', 'Right'],
])

function keyLabel(key: string): string {
  const known = KEY_LABELS.get(key)
  if (known !== undefined) return known
  if (key.length === 1) return key.toUpperCase()
  return key.charAt(0).toUpperCase() + key.slice(1)
}

// 'mod+k' renders as '⌘ K' on Mac and 'Ctrl K' elsewhere, for the help dialog.
export function formatHotkey(combo: string, platform: HotkeyPlatform): string {
  const hotkey = parseHotkey(combo)
  const names = platform.isMac ? MAC_SYMBOLS : WORD_LABELS
  const parts: string[] = []
  if (hotkey.ctrl || (hotkey.mod && !platform.isMac)) parts.push(names.ctrl)
  if (hotkey.alt) parts.push(names.alt)
  if (hotkey.shift) parts.push(names.shift)
  if (hotkey.meta || (hotkey.mod && platform.isMac)) parts.push(names.meta)
  parts.push(keyLabel(hotkey.key))
  return parts.join(' ')
}
