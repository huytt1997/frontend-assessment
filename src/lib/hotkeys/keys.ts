// Combo spellings that map onto the KeyboardEvent.key value they stand for.
const KEY_ALIASES = new Map<string, string>([
  ['esc', 'escape'],
  ['space', ' '],
])

export const QUESTION_MARK = '?'
const SLASH = '/'

export function normalizeKeyName(name: string): string {
  return KEY_ALIASES.get(name) ?? name
}

// '?' is Shift+/ on US layouts, and other layouts send '?' as its own key value.
// Both spellings describe the same key, so a '?' key always implies Shift.
export function canonicalKey(key: string): {
  key: string
  impliesShift: boolean
} {
  if (key === QUESTION_MARK) return { key: SLASH, impliesShift: true }
  return { key, impliesShift: false }
}
