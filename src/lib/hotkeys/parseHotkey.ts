import { normalizeKeyName } from './keys'
import {
  HOTKEY_MODIFIERS,
  type HotkeyModifier,
  type ParsedHotkey,
} from './types'

const COMBO_SEPARATOR = '+'

function isModifier(token: string): token is HotkeyModifier {
  return (HOTKEY_MODIFIERS as readonly string[]).includes(token)
}

// Parses 'mod+shift+k' style combos. Matching is case-insensitive. The last
// token is the key, the rest are modifiers. Throws on an empty key or an
// unknown modifier, so a typo fails at registration instead of never firing.
export function parseHotkey(combo: string): ParsedHotkey {
  const tokens = combo
    .trim()
    .toLowerCase()
    .split(COMBO_SEPARATOR)
    .map((token) => token.trim())
  const rawKey = tokens.pop() ?? ''
  if (rawKey === '' || isModifier(rawKey)) {
    throw new Error(`Invalid hotkey: "${combo}" has no key.`)
  }

  const hotkey: ParsedHotkey = {
    key: normalizeKeyName(rawKey),
    mod: false,
    shift: false,
    alt: false,
    ctrl: false,
    meta: false,
  }
  for (const token of tokens) {
    if (!isModifier(token)) {
      throw new Error(
        `Invalid hotkey: unknown modifier "${token}" in "${combo}".`,
      )
    }
    hotkey[token] = true
  }
  return hotkey
}
