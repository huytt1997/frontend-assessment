import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useHotkeys } from '@/hooks/useHotkeys'
import { detectIsMac, type HotkeyBinding } from '@/lib/hotkeys'
import { ShortcutsContext } from './shortcutsContext'
import { ShortcutsHelpDialog } from './ShortcutsHelpDialog'
import { duplicateLabels, groupShortcuts } from './groupShortcuts'
import {
  DEFAULT_SCOPE,
  type ShortcutRegistration,
  type ShortcutsApi,
} from './types'

export type ShortcutsProviderProps = {
  children: ReactNode
  // Tests pass this explicitly. Omitted, it is detected from the browser.
  isMac?: boolean
}

// '?' also matches Shift+/ on US layouts (see canonicalKey), and it displays as the key the user presses.
const HELP_COMBO = '?'
const HELP_DESCRIPTION = 'Show keyboard shortcuts'
const HELP_REGISTRATION_ID = 0
// Any open aria-modal dialog (including this help dialog) pauses shortcuts underneath it.
const MODAL_SELECTOR = '[aria-modal="true"]'

function noModalOpen(): boolean {
  return document.querySelector(MODAL_SELECTOR) === null
}

// Holds the registry of shortcuts, runs them while no dialog is open, and owns the help dialog.
export function ShortcutsProvider({ children, isMac }: ShortcutsProviderProps) {
  const [registrations, setRegistrations] = useState<
    readonly ShortcutRegistration[]
  >([])
  const [helpOpen, setHelpOpen] = useState(false)
  const lastId = useRef(0)
  const isMacPlatform = isMac ?? detectIsMac()
  const platform = { isMac: isMacPlatform }

  const register = useCallback<ShortcutsApi['register']>(
    (bindings, scope = DEFAULT_SCOPE) => {
      lastId.current += 1
      const id = lastId.current
      setRegistrations((current) => [...current, { id, scope, bindings }])
      return () => {
        setRegistrations((current) =>
          current.filter((entry) => entry.id !== id),
        )
      }
    },
    [],
  )

  const openHelp = useCallback(() => {
    setHelpOpen(true)
  }, [])

  // The help shortcut comes first, so an app binding for the same combo overrides it.
  const allRegistrations = useMemo<readonly ShortcutRegistration[]>(
    () => [
      {
        id: HELP_REGISTRATION_ID,
        scope: DEFAULT_SCOPE,
        bindings: [
          {
            combo: HELP_COMBO,
            description: HELP_DESCRIPTION,
            handler: openHelp,
          },
        ],
      },
      ...registrations,
    ],
    [registrations, openHelp],
  )
  const bindings = useMemo<readonly HotkeyBinding[]>(
    () => allRegistrations.flatMap((registration) => registration.bindings),
    [allRegistrations],
  )

  useHotkeys(bindings, { isMac: isMacPlatform, canHandle: noModalOpen })

  useEffect(() => {
    for (const label of duplicateLabels(allRegistrations, {
      isMac: isMacPlatform,
    })) {
      console.warn(
        `[ShortcutsProvider] "${label}" is registered more than once. The last registration wins.`,
      )
    }
  }, [allRegistrations, isMacPlatform])

  const api = { register }

  return (
    <ShortcutsContext.Provider value={api}>
      {children}
      <ShortcutsHelpDialog
        open={helpOpen}
        onClose={() => {
          setHelpOpen(false)
        }}
        groups={groupShortcuts(allRegistrations, platform)}
      />
    </ShortcutsContext.Provider>
  )
}
