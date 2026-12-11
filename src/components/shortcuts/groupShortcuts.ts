import {
  formatHotkey,
  type HotkeyBinding,
  type HotkeyPlatform,
} from '@/lib/hotkeys'
import type { ShortcutGroup, ShortcutItem, ShortcutRegistration } from './types'

type ScopedBinding = { scope: string; binding: HotkeyBinding }

// The display label doubles as the identity of a shortcut on one platform, so
// 'mod+k' and 'ctrl+k' count as the same shortcut on Windows.
function labelOf(binding: HotkeyBinding, platform: HotkeyPlatform): string {
  return formatHotkey(binding.combo, platform)
}

function flatten(
  registrations: readonly ShortcutRegistration[],
): ScopedBinding[] {
  return registrations.flatMap((registration) =>
    registration.bindings.map((binding) => ({
      scope: registration.scope,
      binding,
    })),
  )
}

// Labels that more than one binding claims. The last registration wins for each.
export function duplicateLabels(
  registrations: readonly ShortcutRegistration[],
  platform: HotkeyPlatform,
): string[] {
  const counts = new Map<string, number>()
  for (const { binding } of flatten(registrations)) {
    const label = labelOf(binding, platform)
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  return [...counts].filter(([, count]) => count > 1).map(([label]) => label)
}

// Lists only the winning binding for each label, grouped by scope in first-seen order.
export function groupShortcuts(
  registrations: readonly ShortcutRegistration[],
  platform: HotkeyPlatform,
): ShortcutGroup[] {
  const seen = new Set<string>()
  const winners: { scope: string; item: ShortcutItem }[] = []
  for (const { scope, binding } of flatten(registrations).reverse()) {
    const label = labelOf(binding, platform)
    if (seen.has(label)) continue
    seen.add(label)
    winners.push({ scope, item: { label, description: binding.description } })
  }

  const byScope = new Map<string, ShortcutItem[]>()
  for (const { scope, item } of winners.reverse()) {
    const items = byScope.get(scope) ?? []
    items.push(item)
    byScope.set(scope, items)
  }
  return [...byScope].map(([scope, items]) => ({ scope, items }))
}
