export const HOTKEY_MODIFIERS = ['mod', 'ctrl', 'meta', 'shift', 'alt'] as const

export type HotkeyModifier = (typeof HOTKEY_MODIFIERS)[number]

// `mod` means Meta on Mac and Ctrl elsewhere. The other modifiers are literal.
export type ParsedHotkey = {
  key: string
  mod: boolean
  shift: boolean
  alt: boolean
  ctrl: boolean
  meta: boolean
}

export type HotkeyPlatform = { isMac: boolean }

export type HotkeyBinding = {
  combo: string
  handler: (event: KeyboardEvent) => void
  description: string
  // Default false: the binding is skipped while focus is in a text field.
  allowInInputs?: boolean
  // Default true: a matched event has its default action cancelled.
  preventDefault?: boolean
}
