import { useContext, useEffect, useEffectEvent } from 'react'
import type { HotkeyBinding } from '@/lib/hotkeys'
import { ShortcutsContext } from './shortcutsContext'
import { DEFAULT_SCOPE } from './types'

export type UseShortcutsOptions = { scope?: string }

// Registers bindings with the nearest ShortcutsProvider while the caller is mounted.
// Handlers always run the latest render's version. Re-registration happens only when
// a combo, description or flag changes, so inline arrays do not loop.
export function useShortcuts(
  bindings: readonly HotkeyBinding[],
  options: UseShortcutsOptions = {},
): void {
  const api = useContext(ShortcutsContext)
  if (api === null) {
    throw new Error('useShortcuts must be used inside a <ShortcutsProvider>.')
  }
  const { register } = api
  const scope = options.scope ?? DEFAULT_SCOPE
  const signature = bindings
    .map((binding) =>
      [
        binding.combo,
        binding.description,
        String(binding.allowInInputs),
        String(binding.preventDefault),
      ].join('\u0000'),
    )
    .join('\u0001')

  const readBindings = useEffectEvent(() => bindings)

  useEffect(() => {
    const registered = readBindings().map((binding, index) => ({
      ...binding,
      handler: (event: KeyboardEvent) => {
        readBindings()[index]?.handler(event)
      },
    }))
    return register(registered, scope)
  }, [register, scope, signature])
}
