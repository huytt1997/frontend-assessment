import { useEffect, useEffectEvent, useMemo } from 'react'
import {
  detectIsMac,
  isEditableTarget,
  matchesHotkey,
  parseHotkey,
  type HotkeyBinding,
  type ParsedHotkey,
} from '@/lib/hotkeys'

export type UseHotkeysOptions = {
  enabled?: boolean
  // Tests pass this explicitly. Omitted, it is detected from the browser.
  isMac?: boolean
  // Return false to skip an event entirely (for example while a dialog is open).
  canHandle?: (event: KeyboardEvent) => boolean
}

type CompiledBinding = { hotkey: ParsedHotkey; binding: HotkeyBinding }

// Listens once on document for keydown and runs the matching binding. Combos
// are parsed when the bindings change, not on every key press. When several
// bindings match, the last one wins. Events already handled elsewhere
// (defaultPrevented) are ignored.
export function useHotkeys(
  bindings: readonly HotkeyBinding[],
  options: UseHotkeysOptions = {},
): void {
  const { enabled = true, isMac, canHandle } = options
  const platform = { isMac: isMac ?? detectIsMac() }

  const compiled = useMemo<readonly CompiledBinding[]>(
    () =>
      bindings.map((binding) => ({
        hotkey: parseHotkey(binding.combo),
        binding,
      })),
    [bindings],
  )

  // Reads the latest compiled bindings without re-subscribing on every render.
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented) return
    if (canHandle && !canHandle(event)) return

    const editable = isEditableTarget(event.target)
    let match: CompiledBinding | undefined
    for (const entry of compiled) {
      if (editable && entry.binding.allowInInputs !== true) continue
      if (matchesHotkey(event, entry.hotkey, platform)) match = entry
    }
    if (!match) return

    if (match.binding.preventDefault !== false) event.preventDefault()
    match.binding.handler(event)
  })

  useEffect(() => {
    if (!enabled) return
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [enabled])
}
