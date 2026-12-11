import type { HotkeyBinding } from '@/lib/hotkeys'

export const DEFAULT_SCOPE = 'General'

export type ShortcutRegistration = {
  id: number
  scope: string
  bindings: readonly HotkeyBinding[]
}

export type ShortcutRegisterFn = (
  bindings: readonly HotkeyBinding[],
  scope?: string,
) => () => void

export type ShortcutsApi = { register: ShortcutRegisterFn }

// label is the combo as displayed on this platform, for example '⌘ K' or 'Ctrl K'.
export type ShortcutItem = { label: string; description: string }

export type ShortcutGroup = { scope: string; items: readonly ShortcutItem[] }
