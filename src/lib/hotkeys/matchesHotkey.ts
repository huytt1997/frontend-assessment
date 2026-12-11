import { canonicalKey } from './keys'
import type { HotkeyPlatform, ParsedHotkey } from './types'

export type HotkeyEventLike = Pick<
  KeyboardEvent,
  'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'
>

// True only when the key and every modifier match exactly. Extra modifiers
// (for example Shift on a mod+k binding) are a mismatch, not a partial match.
export function matchesHotkey(
  event: HotkeyEventLike,
  hotkey: ParsedHotkey,
  platform: HotkeyPlatform,
): boolean {
  const expected = canonicalKey(hotkey.key)
  const actual = canonicalKey(event.key.toLowerCase())
  if (actual.key !== expected.key) return false

  const wantsMeta = hotkey.meta || (hotkey.mod && platform.isMac)
  const wantsCtrl = hotkey.ctrl || (hotkey.mod && !platform.isMac)
  const wantsShift = hotkey.shift || expected.impliesShift
  const hasShift = event.shiftKey || actual.impliesShift

  return (
    event.metaKey === wantsMeta &&
    event.ctrlKey === wantsCtrl &&
    event.altKey === hotkey.alt &&
    hasShift === wantsShift
  )
}
